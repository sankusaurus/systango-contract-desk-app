import { describe, expect, it } from "vitest";
import { emptyData } from "../data/empty";
import { testData } from "../test/fixtures";
import {
  LEGACY_STORAGE_KEY,
  loadStoredData,
  persistData,
  STORAGE_KEY,
  type StorageLike,
} from "./storage";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { values: Record<string, string> } {
  return {
    values: { ...initial },
    getItem(key) {
      return this.values[key] ?? null;
    },
    setItem(key, value) {
      this.values[key] = value;
    },
  };
}

describe("workspace persistence", () => {
  it("starts with an empty workspace", () => {
    expect(loadStoredData(memoryStorage())).toEqual(emptyData);
  });

  it("round-trips valid workspace data", () => {
    const storage = memoryStorage();
    expect(persistData(storage, testData)).toBeNull();
    expect(storage.values[STORAGE_KEY]).toBeTruthy();
    expect(loadStoredData(storage)).toEqual(testData);
  });

  it("falls back to an empty workspace for corrupt stored JSON", () => {
    expect(loadStoredData(memoryStorage({ [STORAGE_KEY]: "{broken" }))).toEqual(emptyData);
  });

  it("does not crash when browser storage rejects writes", () => {
    const storage: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota exceeded");
      },
    };
    expect(persistData(storage, testData)).toMatch(/could not save/i);
  });

  it("removes known sample records while preserving custom legacy records", () => {
    const legacy = {
      ...testData,
      matters: [
        ...testData.matters,
        { ...testData.matters[0], id: "matter_reconome", clientName: "Old sample" },
      ],
      documents: [
        ...testData.documents,
        { ...testData.documents[0], id: "doc_sample", matterId: "matter_reconome" },
      ],
      clauseLibrary: [
        ...testData.clauseLibrary,
        { ...testData.clauseLibrary[0], id: "library_invoice_dispute" },
      ],
    };

    const loaded = loadStoredData(memoryStorage({
      [LEGACY_STORAGE_KEY]: JSON.stringify(legacy),
    }));

    expect(loaded.matters.map((matter) => matter.id)).toEqual(["matter_alpha", "matter_beta"]);
    expect(loaded.documents.some((document) => document.id === "doc_sample")).toBe(false);
    expect(loaded.clauseLibrary.some((clause) => clause.id === "library_invoice_dispute")).toBe(false);
  });
});
