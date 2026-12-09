import { StateGraph } from "@langchain/langgraph";
import { stateAnnotation } from "../state/grapgState.ts";
import { getOpenAI } from "../model/model.ts";
import { SYSTEM_PROMPT } from "../constant/index.ts";

// A generation is a fresh prompt, not mutable global conversation state.
const graph = new StateGraph(stateAnnotation)
  .addNode("generate", async (state: typeof stateAnnotation.State) => {
    const response = await getOpenAI().invoke(state.messages, { response_format: { type: "json_object" } });
    return { messages: [response] };
  })
  .addEdge("__start__", "generate")
  .addEdge("generate", "__end__")
  .compile();

export default async function modelInvoke({ userMessage }: { userMessage: string; diagram: number }) {
  const state = await graph.invoke({
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ],
  });
  return state.messages.at(-1)?.content;
}
