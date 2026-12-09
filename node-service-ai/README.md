# FlowBoard AI service

Run `bun install --frozen-lockfile` then `bun src/server.ts`. On Render, use the platform `PORT` and set `OPENAI_API_KEY` as a service secret to enable generation. Without that secret the service can still start and answer health checks; authenticated generation requests return 503.

Set the same high-entropy `LLM_SERVICE_TOKEN` on this service and the Go API; only the authenticated Go backend should call `POST /llm-diagram`. Configure the Go service's `LLM_URL` to this service's HTTPS origin. The token belongs on the servers only, never under a `VITE_` variable or in Git.

On a new release configure the token on Go first (the previous Node service tolerates the extra authorization header), then roll out the protected Node service before enabling the new frontend. Go's preview endpoint checks diagram edit permissions and reserves one AI credit per call, refunding failed calls. Preview never saves or replaces diagrams; saving an accepted preview is a separate normal canvas save.

`GET /health` checks process availability. Test without using real model credentials via `node --test src/app.test.ts` with a modern Node runtime after installing dependencies, or `bun test src/app.test.ts`.
