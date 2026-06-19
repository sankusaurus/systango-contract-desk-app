import { emptyData } from "../data/empty";
import type { AppData } from "../types";
import { validateImport } from "./validation";

export const STORAGE_KEY = "systango-contract-desk:v2";
export const LEGACY_STORAGE_KEY = "systango-contract-desk:v1";

const sampleMatterIds = new Set([
  "matter_reconome",
  "matter_procurement_sharks",
  "matter_data_driven",
  "matter_greenleaf",
  "matter_home_royalties",
]);

const sampleClauseLibraryIds = new Set([
  "library_invoice_dispute",
  "library_ip_assignment",
  "library_liability_cap",
  "library_confidentiality",
  "library_acceptance",
  "library_dependencies",
]);

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function removeSampleRecords(data: AppData): AppData {
  const matters = data.matters.filter((matter) => !sampleMatterIds.has(matter.id));
  const matterIds = new Set(matters.map((matter) => matter.id));
  return {
    ...data,
    matters,
    documents: data.documents.filter((item) => matterIds.has(item.matterId)),
    negotiationEntries: data.negotiationEntries.filter((item) => matterIds.has(item.matterId)),
    clausePositions: data.clausePositions.filter((item) => matterIds.has(item.matterId)),
    clauseLibrary: data.clauseLibrary.filter((item) => !sampleClauseLibraryIds.has(item.id)),
    risks: data.risks.filter((item) => matterIds.has(item.matterId)),
    approvals: data.approvals.filter((item) => matterIds.has(item.matterId)),
    tasks: data.tasks.filter((item) => matterIds.has(item.matterId)),
  };
}

export function loadStoredData(storage: StorageLike | undefined): AppData {
  if (!storage) return emptyData;

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) return validateImport(JSON.parse(raw));

    const legacyRaw = storage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) return emptyData;
    return removeSampleRecords(validateImport(JSON.parse(legacyRaw)));
  } catch {
    return emptyData;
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
