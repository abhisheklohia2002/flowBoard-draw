export type EditorTool = "select" | "draw" | "erase";

export type FreehandPoint = {
  x: number;
  y: number;
  pressure?: number;
};
