import { ExternalLink, FileText, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { Badge, StatusBadge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { documentStatuses, documentTypes } from "../types";
import { formatDate, safeUrl } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";

export function DocumentsPage() {
  const { data } = useAppStore();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const filtered = useMemo(() => data.documents.filter((document) => {
    const matter = data.matters.find((item) => item.id === document.matterId);
    const text = `${document.documentName} ${document.notes} ${document.version} ${matter?.clientName ?? ""}`.toLowerCase();
    return (!query || text.includes(query.toLowerCase())) && (!type || document.documentType === type) && (!status || document.status === status);
  }), [data, query, status, type]);

  return (
    <>
      <PageHeader eyebrow="Version control" title="Documents" description="Find the current source, redline, clean copy, or execution version across the whole portfolio." />
      <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card md:grid-cols-[1fr_200px_220px]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><Input aria-label="Search documents" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" placeholder="Search document names, versions, matters..." /></div>
        <Select aria-label="Filter by document type" value={type} onChange={(e) => setType(e.target.value)}><option value="">All document types</option>{documentTypes.map((item) => <option key={item}>{item}</option>)}</Select>
        <Select aria-label="Filter by document status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All document statuses</option>{documentStatuses.map((item) => <option key={item}>{item}</option>)}</Select>
      </div>
      {filtered.length ? <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Document</th><th className="px-5 py-3">Matter</th><th className="px-5 py-3">Type</th><th className="px-5 py-3">Version</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Owner</th><th className="px-5 py-3">Added</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-slate-100">{filtered.map((document) => {
        const matter = data.matters.find((item) => item.id === document.matterId);
        return <tr key={document.id} className="hover:bg-slate-50/60"><td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700"><FileText className="h-4 w-4" /></div><div><p className="font-semibold text-slate-900">{document.documentName}</p><p className="mt-1 max-w-xs truncate text-xs text-slate-500">{document.notes || document.format}</p></div></div></td><td className="px-5 py-4"><Link to={`/matters/${document.matterId}?tab=documents`} className="font-semibold text-teal-700">{matter?.clientName ?? "Unknown matter"}</Link></td><td className="px-5 py-4"><Badge>{document.documentType}</Badge></td><td className="px-5 py-4 font-semibold text-slate-700">{document.version}</td><td className="px-5 py-4"><StatusBadge>{document.status}</StatusBadge></td><td className="px-5 py-4 text-slate-600">{document.owner || "—"}</td><td className="px-5 py-4 text-slate-600">{formatDate(document.dateAdded)}</td><td className="px-5 py-4">{safeUrl(document.link) ? <Button asChild variant="outline" size="sm"><a href={document.link} target="_blank" rel="noreferrer">Open <ExternalLink className="h-3.5 w-3.5" /></a></Button> : <Button variant="outline" size="sm" disabled aria-label={`${document.documentName}: no valid link recorded`} title="No valid link recorded">No link</Button>}</td></tr>;
      })}</tbody></table></div></Card> : <EmptyState title="No documents found" description="Adjust your filters or add a document from a matter workspace." />}
    </>
  );
}
