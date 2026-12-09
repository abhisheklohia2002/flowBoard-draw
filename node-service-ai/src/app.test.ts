import assert from "node:assert/strict";
import test from "node:test";
import type { AddressInfo } from "node:net";
import { createApp, type DiagramPrompt } from "./app.ts";

const token = "test-internal-token";
const model = { title: "Orders", description: "", entities: [], relationships: [] };

async function withServer(generate: ((input: DiagramPrompt) => Promise<unknown>) | null, run: (origin: string) => Promise<void>, secret = token) {
  const server = createApp(generate, secret).listen(0, "127.0.0.1");
  try {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    await run("http://127.0.0.1:" + (server.address() as AddressInfo).port);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
}

function request(origin: string, body: unknown, authorization?: string) {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (authorization) headers.Authorization = "Bearer " + authorization;
  return fetch(origin + "/llm-diagram", { method: "POST", headers, body: JSON.stringify(body) });
}

test("service token is required and validated before model call; prompt must be valid", async () => {
  let calls = 0;
  await withServer(async input => {
    calls++;
    assert.deepEqual(input, { userMessage: "orders", diagram: 42 });
    return "\x60\x60\x60json\n" + JSON.stringify(model) + "\n\x60\x60\x60";
  }, async origin => {
    assert.equal((await fetch(origin + "/health")).status, 200);
    assert.equal((await request(origin, { userMessage: "orders", diagram: 42 })).status, 401);
    assert.equal((await request(origin, { userMessage: "orders", diagram: 42 }, "wrong")).status, 401);
    assert.equal((await request(origin, { userMessage: " ", diagram: 42 }, token)).status, 400);
    assert.equal((await request(origin, { userMessage: "orders", diagram: -1 }, token)).status, 400);
    const response = await request(origin, { userMessage: " orders ", diagram: 42 }, token);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), model);
  });
  assert.equal(calls, 1);
});

test("unconfigured deployments fail closed; invalid output returns a safe error", async () => {
  await withServer(async () => { assert.fail("provider must not be called"); }, async origin => {
    assert.equal((await request(origin, { userMessage: "orders", diagram: 42 }, token)).status, 503);
  }, "");
  await withServer(async () => "invalid upstream content", async origin => {
    const response = await request(origin, { userMessage: "orders", diagram: 42 }, token);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { message: "AI generation could not be completed." });
  });
});


test("missing OpenAI credential keeps health responsive and authenticated generation fails closed", async () => {
  await withServer(null, async origin => {
    const health = await fetch(origin + "/health");
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: "ok" });
    const body = { userMessage: "orders", diagram: 42 };
    assert.equal((await request(origin, body)).status, 401);
    const response = await request(origin, body, token);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { message: "AI provider is not configured" });
  });
});
