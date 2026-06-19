import { createContext } from "react";
import type { AppData, CollectionKey, EntityFor } from "../types";

export interface AppStoreValue {
  data: AppData;
  storageError: string | null;
  saveEntity: <K extends CollectionKey>(collection: K, entity: EntityFor<K>) => void;
  deleteEntity: <K extends CollectionKey>(collection: K, id: string) => void;
  deleteMatter: (matterId: string) => void;
  replaceData: (data: AppData) => void;
  importData: (value: unknown) => AppData;
  resetData: () => void;
}

export const AppStoreContext = createContext<AppStoreValue | null>(null);
