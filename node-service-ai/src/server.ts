import { createApp } from "./app.ts";
import { config } from "../config/config.ts";
import modelInvoke from "./graph/graph.ts";

const app = createApp(config.OPENAI_API_KEY ? modelInvoke : null, config.LLM_SERVICE_TOKEN);
const server = app.listen(Number(config.port), () => {
  const address = server.address();
  console.log("FlowBoard AI listening on port", typeof address === "object" && address ? address.port : config.port);
});
