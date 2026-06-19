import { seedData } from "../data/seed";
import type { AppData } from "../types";
import { validateImport } from "./validation";

export const STORAGE_KEY = "systango-contract-desk:v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadStoredData(storage: StorageLike | undefined): AppData {
  if (!storage) return seedData;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return seedData;
    const data = validateImport(JSON.parse(raw));
    const sampleMatterIds = new Set([
      "matter_reconome",
      "matter_procurement_sharks",
      "matter_data_driven",
      "matter_greenleaf",
    ]);
    const isSampleWorkspace = data.matters.some((matter) => sampleMatterIds.has(matter.id));
    if (!isSampleWorkspace || data.matters.some((matter) => matter.id === "matter_home_royalties")) {
      return data;
    }

    const homeMatter = seedData.matters.find((matter) => matter.id === "matter_home_royalties");
    if (!homeMatter) return data;
    return {
      ...data,
      matters: [...data.matters, homeMatter],
      documents: [...data.documents, ...seedData.documents.filter((item) => item.matterId === homeMatter.id)],
      negotiationEntries: [...data.negotiationEntries, ...seedData.negotiationEntries.filter((item) => item.matterId === homeMatter.id)],
      clausePositions: [...data.clausePositions, ...seedData.clausePositions.filter((item) => item.matterId === homeMatter.id)],
      risks: [...data.risks, ...seedData.risks.filter((item) => item.matterId === homeMatter.id)],
      approvals: [...data.approvals, ...seedData.approvals.filter((item) => item.matterId === homeMatter.id)],
      tasks: [...data.tasks, ...seedData.tasks.filter((item) => item.matterId === homeMatter.id)],
    };
  } catch {
    return seedData;
  }
}

export function persistData(storage: StorageLike | undefined, data: AppData): string | null {
  if (!storage) return "Browser storage is unavailable. Changes will not persist after refresh.";

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return null;
  } catch {
    return "The browser could not save this workspace. Export a JSON backup before closing the page.";
  }
}
