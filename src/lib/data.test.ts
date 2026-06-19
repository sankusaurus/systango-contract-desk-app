import { describe, expect, it } from "vitest";
import { seedData } from "../data/seed";
import { removeEntity, removeMatter, upsertEntity } from "./data";

describe("data operations", () => {
  it("adds and updates only the matching collection type", () => {
    const created = { ...seedData.tasks[0], id: "task_test", title: "New task" };
    const afterCreate = upsertEntity(seedData, "tasks", created);
    expect(afterCreate.tasks).toContainEqual(created);
    expect(afterCreate.matters).toEqual(seedData.matters);

    const updated = { ...created, title: "Updated task" };
    const afterUpdate = upsertEntity(afterCreate, "tasks", updated);
    expect(afterUpdate.tasks.filter((task) => task.id === created.id)).toEqual([updated]);
  });

  it("deletes a matter and every matter-owned record atomically", () => {
    const matterId = "matter_reconome";
    const result = removeMatter(seedData, matterId);

    expect(result.matters.some((record) => record.id === matterId)).toBe(false);
    expect(result.documents.some((record) => record.matterId === matterId)).toBe(false);
    expect(result.negotiationEntries.some((record) => record.matterId === matterId)).toBe(false);
    expect(result.clausePositions.some((record) => record.matterId === matterId)).toBe(false);
    expect(result.risks.some((record) => record.matterId === matterId)).toBe(false);
    expect(result.approvals.some((record) => record.matterId === matterId)).toBe(false);
    expect(result.tasks.some((record) => record.matterId === matterId)).toBe(false);
    expect(result.clauseLibrary).toEqual(seedData.clauseLibrary);
  });

  it("clears task links when their document is deleted", () => {
    const linkedTask = seedData.tasks.find((task) => task.linkedDocumentId)!;
    const result = removeEntity(seedData, "documents", linkedTask.linkedDocumentId);
    expect(result.documents.some((document) => document.id === linkedTask.linkedDocumentId)).toBe(false);
    expect(result.tasks.find((task) => task.id === linkedTask.id)?.linkedDocumentId).toBe("");
  });
});
