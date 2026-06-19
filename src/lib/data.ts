import type { AppData, CollectionKey, EntityFor } from "../types";

export function upsertEntity<K extends CollectionKey>(
  data: AppData,
  collection: K,
  entity: EntityFor<K>,
): AppData {
  const records = data[collection] as EntityFor<K>[];
  const exists = records.some((record) => record.id === entity.id);
  const next = exists
    ? records.map((record) => (record.id === entity.id ? entity : record))
    : [...records, entity];

  return { ...data, [collection]: next };
}

export function removeEntity<K extends CollectionKey>(
  data: AppData,
  collection: K,
  id: string,
): AppData {
  if (collection === "documents") {
    return {
      ...data,
      documents: data.documents.filter((document) => document.id !== id),
      tasks: data.tasks.map((task) =>
        task.linkedDocumentId === id ? { ...task, linkedDocumentId: "" } : task,
      ),
    };
  }

  return {
    ...data,
    [collection]: data[collection].filter((record) => record.id !== id),
  };
}

export function removeMatter(data: AppData, matterId: string): AppData {
  return {
    ...data,
    matters: data.matters.filter((matter) => matter.id !== matterId),
    documents: data.documents.filter((document) => document.matterId !== matterId),
    negotiationEntries: data.negotiationEntries.filter((entry) => entry.matterId !== matterId),
    clausePositions: data.clausePositions.filter((clause) => clause.matterId !== matterId),
    risks: data.risks.filter((risk) => risk.matterId !== matterId),
    approvals: data.approvals.filter((approval) => approval.matterId !== matterId),
    tasks: data.tasks.filter((task) => task.matterId !== matterId),
  };
}
