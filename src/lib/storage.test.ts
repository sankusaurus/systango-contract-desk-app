import { describe, expect, it } from "vitest";
import { seedData } from "../data/seed";
import { loadStoredData, persistData, STORAGE_KEY, type StorageLike } from "./storage";

function memoryStorage(initial?: string): StorageLike & { value: string | null } {
  return {
    value: initial ?? null,
    getItem(key) {
      return key === STORAGE_KEY ? this.value : null;
    },
    setItem(key, value) {
      if (key === STORAGE_KEY) this.value = value;
    },
  };
}

describe("workspace persistence", () => {
  it("round-trips valid workspace data", () => {
    const storage = memoryStorage();
    expect(persistData(storage, seedData)).toBeNull();
    expect(loadStoredData(storage)).toEqual(seedData);
  });

  it("falls back to seed data for corrupt stored JSON", () => {
    expect(loadStoredData(memoryStorage("{broken"))).toEqual(seedData);
  });

  it("does not crash when browser storage rejects writes", () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota exceeded");
      },
    };
    expect(persistData(storage, seedData)).toMatch(/could not save/i);
  });

  it("adds the separate Home Royalties recovery matter to an older sample workspace", () => {
    const oldSample = {
      ...seedData,
      matters: seedData.matters.filter((matter) => matter.id !== "matter_home_royalties"),
      documents: seedData.documents.filter((item) => item.matterId !== "matter_home_royalties"),
      negotiationEntries: seedData.negotiationEntries.filter((item) => item.matterId !== "matter_home_royalties"),
      risks: seedData.risks.filter((item) => item.matterId !== "matter_home_royalties"),
      approvals: seedData.approvals.filter((item) => item.matterId !== "matter_home_royalties"),
      tasks: seedData.tasks.filter((item) => item.matterId !== "matter_home_royalties"),
    };
    const loaded = loadStoredData(memoryStorage(JSON.stringify(oldSample)));
    expect(loaded.matters.find((matter) => matter.id === "matter_home_royalties")?.matterCategory).toBe("Debt Recovery");
  });
});
