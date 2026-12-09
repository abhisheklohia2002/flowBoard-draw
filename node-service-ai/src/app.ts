import { timingSafeEqual } from "node:crypto";
import express, { type ErrorRequestHandler, type Request, type Response } from "express";

export type DiagramPrompt = { userMessage: string; diagram: number };
type Generate = (request: DiagramPrompt) => Promise<unknown>;

export function createApp(generate: Generate | null, serviceToken: string) {
  const app = express();
  app.disable("x-powered-by");
  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.post("/llm-diagram", (req, res, next) => {
    if (!serviceToken) {
      res.status(503).json({ message: "AI service is not configured." });
      return;
    }
    const supplied = Buffer.from(req.get("Authorization") ?? "");
    const expected = Buffer.from("Bearer " + serviceToken);
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      res.status(401).json({ message: "Unauthorized." });
      return;
    }
    next();
  }, express.json({ limit: "32kb" }), async (req: Request, res: Response) => {
    if (!generate) {
      res.status(503).json({ message: "AI provider is not configured" });
      return;
    }
    const prompt = typeof req.body?.userMessage === "string" ? req.body.userMessage.trim() : "";
    const diagram = req.body?.diagram;
    if (!prompt || Array.from(prompt).length > 4000 || !Number.isSafeInteger(diagram) || diagram <= 0) {
      res.status(400).json({ message: "Invalid diagram request." });
      return;
    }
    try {
      const result = await generate({ userMessage: prompt, diagram });
      res.json(parseGeneratedDiagram(result));
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      // Do not log prompts, provider payloads or secrets.
      const timedOut = name === "AbortError" || name === "APIConnectionTimeoutError" || name === "TimeoutError";
      res.status(timedOut ? 504 : 502).json({ message: "AI generation could not be completed." });
    }
  });

  const badRequest: ErrorRequestHandler = (err, _req, res, _next) => {
    const status = err?.type === "entity.too.large" ? 413 : 400;
    res.status(status).json({ message: "Invalid diagram request." });
  };
  app.use(badRequest);
  return app;
}

function parseGeneratedDiagram(result: unknown) {
  const content = Array.isArray(result)
    ? result.map(part => typeof part === "string" ? part : typeof part?.text === "string" ? part.text : "").join("")
    : result;
  if (typeof content !== "string" || content.length > 256 * 1024) throw new Error("Invalid provider response");
  const trimmed = content.trim();
  const fenced = /^\x60\x60\x60(?:json)?\s*([\s\S]*?)\s*\x60\x60\x60$/i.exec(trimmed);
  const diagram = JSON.parse(fenced?.[1] ?? trimmed);
  if (!diagram || typeof diagram !== "object" ||
      !Array.isArray(diagram.entities) || !Array.isArray(diagram.relationships) ||
      typeof diagram.title !== "string" || typeof diagram.description !== "string") {
    throw new Error("Invalid diagram structure");
  }
  return diagram;
}
