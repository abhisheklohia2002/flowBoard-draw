import type { User } from "@/types/auth";

export type DiagramAttribute = { name: string; type: string; primaryKey: boolean; nullable: boolean };
type Entity = { id: string; name: string; attributes: DiagramAttribute[] };
type Relationship = { from: string; to: string; type: string; label: string };
export type DraftDiagram = { title: string; description: string; entities: Entity[]; relationships: Relationship[] };
export type DraftResponse = { preview: true; data: DraftDiagram; user?: User };

const text = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
export function parsePreview(value: unknown): DraftResponse {
  if (!object(value) || value.preview !== true || !object(value.data)) {
    throw new Error("This server doesn’t support safe AI previews yet. Your canvas was not changed by the editor.");
  }
  const { data } = value;
  if (!text(data.title) || typeof data.description !== "string" || !Array.isArray(data.entities) ||
      data.entities.length < 1 || data.entities.length > 24 || !Array.isArray(data.relationships) || data.relationships.length > 72) {
    throw new Error("AI returned an incomplete diagram. Try a smaller prompt.");
  }
  const ids = new Set<string>();
  for (const entity of data.entities) {
    if (!object(entity) || !text(entity.id) || ids.has(entity.id) || !text(entity.name) ||
      !Array.isArray(entity.attributes) || entity.attributes.length > 30 ||
      !entity.attributes.every((a) => object(a) && text(a.name) && text(a.type) &&
        typeof a.primaryKey === "boolean" && typeof a.nullable === "boolean")) {
      throw new Error("AI returned invalid entities. Try generating again.");
    }
    ids.add(entity.id);
  }
  for (const relationship of data.relationships) {
    if (!object(relationship) || !text(relationship.from) || !text(relationship.to) ||
      !ids.has(relationship.from) || !ids.has(relationship.to) || !text(relationship.type) ||
      typeof relationship.label !== "string") {
      throw new Error("AI returned an invalid relationship. Try generating again.");
    }
  }
  return value as DraftResponse;
}
