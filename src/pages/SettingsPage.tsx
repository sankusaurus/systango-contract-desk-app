import { Database, Download, HardDrive, RotateCcw, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { PageHeader } from "../components/PageHeader";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Dialog } from "../components/ui/dialog";
import { downloadJson } from "../lib/utils";
import { firstValidationMessage } from "../lib/validation";
import { useAppStore } from "../store/useAppStore";
import type { AppData } from "../types";

export function SettingsPage() {
  const { data, importData, replaceData, resetData, storageError } = useAppStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [importError, setImportError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const recordCount = data.matters.length + data.documents.length + data.negotiationEntries.length + data.clausePositions.length + data.clauseLibrary.length + data.risks.length + data.approvals.length + data.tasks.length;

  const pickImport = () => {
    setImportError("");
    inputRef.current?.click();
  };
  const readImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      setPendingImport(importData(parsed));
    } catch (error) {
      setImportError(firstValidationMessage(error));
    }
  };

  return (
    <>
      <PageHeader eyebrow="Workspace control" title="Settings" description="Manage local persistence, backups, restores, and workspace data for this browser-based application." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><HardDrive className="h-5 w-5" /></div>
          <h2 className="mt-5 text-lg font-bold text-slate-950">Local workspace</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Data is stored in this browser using localStorage. No contract data is sent to a backend in this MVP.</p>
          {storageError ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{storageError}</p> : null}
          <dl className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Matters</dt><dd className="font-bold text-slate-800">{data.matters.length}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Documents</dt><dd className="font-bold text-slate-800">{data.documents.length}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Total records</dt><dd className="font-bold text-slate-800">{recordCount}</dd></div>
          </dl>
        </Card>
        <Card className="p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><Database className="h-5 w-5" /></div>
          <h2 className="mt-5 text-lg font-bold text-slate-950">Backup and restore</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Export a complete JSON backup. Imports are validated before you are asked to overwrite the current workspace.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button variant="accent" onClick={() => downloadJson(`systango-contract-desk-${new Date().toISOString().slice(0, 10)}.json`, data)}><Download className="h-4 w-4" /> Export JSON</Button>
            <Button variant="outline" onClick={pickImport}><Upload className="h-4 w-4" /> Import JSON</Button>
            <input ref={inputRef} type="file" accept="application/json,.json" onChange={readImport} className="hidden" />
          </div>
          {importError ? <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Import failed: {importError}</p> : null}
        </Card>
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="font-bold text-slate-950">Clear workspace</h2><p className="mt-1 text-sm text-slate-500">Remove every matter and related record stored in this browser.</p></div>
            <Button variant="outline" onClick={() => setResetOpen(true)}><RotateCcw className="h-4 w-4" /> Clear all data</Button>
          </div>
        </Card>
      </div>
      <Dialog open={pendingImport !== null} onOpenChange={(open) => { if (!open) setPendingImport(null); }} title="Overwrite current workspace?" description={`This valid backup contains ${pendingImport?.matters.length ?? 0} matters. Your current browser data will be replaced.`} width="md"><div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setPendingImport(null)}>Cancel</Button><Button variant="destructive" onClick={() => { if (pendingImport) replaceData(pendingImport); setPendingImport(null); }}>Import and overwrite</Button></div></Dialog>
      <Dialog open={resetOpen} onOpenChange={setResetOpen} title="Clear this workspace?" description="All matters and related records stored in this browser will be removed. Export a backup first if needed." width="md"><div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="destructive" onClick={() => { resetData(); setResetOpen(false); }}>Clear workspace</Button></div></Dialog>
    </>
  );
}
