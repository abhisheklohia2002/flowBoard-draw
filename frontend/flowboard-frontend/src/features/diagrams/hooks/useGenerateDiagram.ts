import { useMutation } from "@tanstack/react-query";
import { llm } from "../api/diagrams.api";

export function useGenerateDiagram(diagramID: number, userID: number) {
  return useMutation({
    mutationFn: (prompt: string) => llm(prompt, diagramID, userID),
    retry: false,
  });
}
