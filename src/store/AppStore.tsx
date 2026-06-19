import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { emptyData } from "../data/empty";
import { removeEntity, removeMatter, upsertEntity } from "../lib/data";
import { loadStoredData, persistData } from "../lib/storage";
import { validateImport } from "../lib/validation";
import type { AppData, CollectionKey, EntityFor } from "../types";
import { AppStoreContext, type AppStoreValue } from "./AppStoreContext";

function browserStorage() {
  if (typeof window === "undefined") return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadStoredData(browserStorage()));
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    setStorageError(persistData(browserStorage(), data));
  }, [data]);

  const saveEntity = useCallback(
    <K extends CollectionKey>(collection: K, entity: EntityFor<K>) => {
      setData((current) => upsertEntity(current, collection, entity));
    },
    [],
  );

  const deleteEntity = useCallback(<K extends CollectionKey>(collection: K, id: string) => {
    setData((current) => removeEntity(current, collection, id));
  }, []);

  const deleteMatter = useCallback((matterId: string) => {
    setData((current) => removeMatter(current, matterId));
  }, []);

  const replaceData = useCallback((next: AppData) => setData(validateImport(next)), []);
  const importData = useCallback((value: unknown) => validateImport(value), []);
  const resetData = useCallback(() => setData(emptyData), []);

  const value = useMemo<AppStoreValue>(
    () => ({
      data,
      storageError,
      saveEntity,
      deleteEntity,
      deleteMatter,
      replaceData,
      importData,
      resetData,
    }),
    [
      data,
      storageError,
      saveEntity,
      deleteEntity,
      deleteMatter,
      replaceData,
      importData,
      resetData,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}
