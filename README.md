# FlowBoard

FlowBoard is a collaborative ER diagram editor. Sketch directly on the canvas with a mouse or touch, or describe a database in plain English and insert the resulting entities and relationships into the same board.

## Try the editor

1. Sign in and open or create a diagram.
2. **Draw** is active by default. Use **Select** to move existing content, or **Erase ink** to remove freehand strokes.
3. Choose **AI**, describe your schema, and select **Generate preview**. Review the entities and relationships before choosing **Add to canvas**. This appends to the existing board; no existing drawing is removed.
4. Click **Save** to persist the board. Previously saved diagram shapes can still be opened and edited.

## Services

| Service | Directory | Role |
| --- | --- | --- |
| React + Vite | `frontend/flowboard-frontend` | Ant Design Mobile controls, React Flow, pressure-sensitive freehand drawing |
| Go + Gin | `backend` | Authentication, projects, canvas storage and realtime collaboration over WebSockets/Redis |
| Bun + Node-compatible TypeScript | `node-service-ai` | Generates and validates ER diagrams using OpenAI |

Run the frontend with `npm install` then `npm run dev`, and set its `VITE_API_BASE_URL` to the Go API. See the frontend and AI service READMEs for development details.

The new editor calls the authenticated Go endpoint `POST /api/llm/:userId/preview`. The board must be editable by the signed-in user. The Go API calls the AI service using a shared server-only `LLM_SERVICE_TOKEN`; configure the same secret on both services and set Go's `LLM_URL` to the AI service's HTTPS origin. `OPENAI_API_KEY` belongs on the AI service only. Do not expose either secret in frontend configuration. A successful preview response does not save the board; failed provider requests do not consume a generation credit.

Deploy the Go API before releasing the updated frontend. Keep the existing PostgreSQL and Redis configuration. No database migration is required for this editor update.
