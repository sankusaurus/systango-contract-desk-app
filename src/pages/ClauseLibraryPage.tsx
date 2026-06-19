import { BookOpen, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { ClauseLibraryForm } from "../components/forms/EntityForms";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Dialog } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { useAppStore } from "../store/useAppStore";
import type { ClauseLibraryEntry } from "../types";

export function ClauseLibraryPage() {
  const { data, saveEntity, deleteEntity } = useAppStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<ClauseLibraryEntry | "new" | null>(null);
  const [deleting, setDeleting] = useState<ClauseLibraryEntry | null>(null);
  const filtered = useMemo(() => data.clauseLibrary.filter((entry) => `${entry.clauseName} ${entry.category} ${entry.preferredPosition} ${entry.fallbackPosition}`.toLowerCase().includes(query.toLowerCase())), [data.clauseLibrary, query]);

  return (
    <>
      <PageHeader eyebrow="Standard positions" title="Clause Library" description="Reusable preferred, fallback, and unacceptable positions for consistent negotiations." actions={<Button variant="accent" onClick={() => setEditing("new")}><Plus className="h-4 w-4" /> New clause</Button>} />
      <div className="relative mb-5 max-w-xl"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input aria-label="Search clause library" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" placeholder="Search clause positions..." /></div>
      {filtered.length ? <div className="grid gap-4 xl:grid-cols-2">{filtered.map((entry) => (
        <Card key={entry.id} className="p-5">
          <div className="flex items-start justify-between gap-4"><div className="flex items-start gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><BookOpen className="h-4 w-4" /></div><div><h2 className="font-bold text-slate-950">{entry.clauseName}</h2><Badge className="mt-2">{entry.category}</Badge></div></div><div className="flex"><Button variant="ghost" size="icon" onClick={() => setEditing(entry)} title="Edit clause"><Edit3 className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setDeleting(entry)} title="Delete clause"><Trash2 className="h-4 w-4 text-red-500" /></Button></div></div>
          <div className="mt-5 space-y-4 text-sm"><div className="rounded-xl bg-teal-50 p-4"><p className="text-[11px] font-bold uppercase text-teal-700">Preferred position</p><p className="mt-2 leading-6 text-slate-700">{entry.preferredPosition}</p></div><div className="rounded-xl bg-amber-50 p-4"><p className="text-[11px] font-bold uppercase text-amber-700">Fallback</p><p className="mt-2 leading-6 text-slate-700">{entry.fallbackPosition}</p></div><div className="rounded-xl bg-red-50 p-4"><p className="text-[11px] font-bold uppercase text-red-700">Do not accept</p><p className="mt-2 leading-6 text-slate-700">{entry.doNotAccept}</p></div></div>
        </Card>
      ))}</div> : <EmptyState title="No clause positions found" description="Create a reusable position or broaden your search." action={<Button variant="accent" onClick={() => setEditing("new")}>Create clause position</Button>} />}
      <Dialog open={editing !== null} onOpenChange={(open) => { if (!open) setEditing(null); }} title={editing === "new" ? "Create clause library entry" : "Edit clause library entry"} width="xl"><ClauseLibraryForm initial={editing && editing !== "new" ? editing : undefined} onSave={(value) => { saveEntity("clauseLibrary", value); setEditing(null); }} onCancel={() => setEditing(null)} /></Dialog>
      <Dialog open={deleting !== null} onOpenChange={(open) => { if (!open) setDeleting(null); }} title={`Delete ${deleting?.clauseName ?? "clause"}?`} description="Existing matter-specific clause positions will not be changed." width="md"><div className="flex justify-end gap-3"><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button><Button variant="destructive" onClick={() => { if (deleting) deleteEntity("clauseLibrary", deleting.id); setDeleting(null); }}>Delete</Button></div></Dialog>
    </>
  );
}
