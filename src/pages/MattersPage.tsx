import { HandCoins, LayoutGrid, List, Plus, Scale, Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { MatterCard } from "../components/MatterCard";
import { PageHeader } from "../components/PageHeader";
import { MatterForm } from "../components/forms/EntityForms";
import { Button } from "../components/ui/button";
import { Dialog } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { matterCategories, matterStages, riskLevels, type Matter } from "../types";
import { useAppStore } from "../store/useAppStore";

export function MattersPage() {
  const { data, saveEntity } = useAppStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [stage, setStage] = useState("");
  const [category, setCategory] = useState("");
  const [risk, setRisk] = useState("");
  const [owner, setOwner] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const dialogOpen = searchParams.get("new") === "1";
  const urlQuery = searchParams.get("q") ?? "";

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  const updateQuery = (nextQuery: string) => {
    setQuery(nextQuery);
    const next = new URLSearchParams(searchParams);
    if (nextQuery.trim()) next.set("q", nextQuery);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = query.toLowerCase().trim();
    return data.matters.filter((matter) => {
      const searchable = [
        matter.clientName,
        matter.counterpartyEntity,
        matter.summary,
        matter.nextAction,
        ...data.documents.filter((item) => item.matterId === matter.id).map((item) => item.documentName),
        ...data.negotiationEntries.filter((item) => item.matterId === matter.id).flatMap((item) => [item.issue, item.relatedClause]),
        ...data.clausePositions.filter((item) => item.matterId === matter.id).flatMap((item) => [item.clauseName, item.counterpartyAsk, item.preferredPosition, item.finalPosition]),
        ...data.risks.filter((item) => item.matterId === matter.id).map((item) => item.title),
      ].join(" ").toLowerCase();
      return (!needle || searchable.includes(needle))
        && (!category || matter.matterCategory === category)
        && (!stage || matter.stage === stage)
        && (!risk || matter.riskLevel === risk)
        && (!owner || [matter.legalOwner, matter.commercialOwner, matter.deliveryOwner, matter.financeOwner].includes(owner));
    });
  }, [category, data, owner, query, risk, stage]);

  const owners = [...new Set(data.matters.flatMap((matter) => [matter.legalOwner, matter.commercialOwner, matter.deliveryOwner, matter.financeOwner]).filter(Boolean))].sort();
  const closeDialog = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("new");
    setSearchParams(next);
  };
  const saveMatter = (matter: Matter) => {
    saveEntity("matters", matter);
    closeDialog();
  };

  return (
    <>
      <PageHeader
        eyebrow="Work portfolio"
        title="Matters"
        description="Agreement negotiations and debt recovery are managed as distinct workflows, with the right records and actions for each."
        actions={<Button variant="accent" onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), new: "1" })}><Plus className="h-4 w-4" /> New matter</Button>}
      />
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        {[
          { category: "Agreement Negotiation", icon: Scale, description: "Drafts, positions, decisions, and execution" },
          { category: "Debt Recovery", icon: HandCoins, description: "Claims, evidence, demands, and settlements" },
        ].map(({ category: item, icon: Icon, description }) => {
          const active = category === item;
          const count = data.matters.filter((matter) => matter.matterCategory === item).length;
          return (
            <button
              key={item}
              onClick={() => setCategory(active ? "" : item)}
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                active ? "border-teal-400 bg-teal-50 shadow-sm ring-2 ring-teal-100" : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${item === "Debt Recovery" ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700"}`}><Icon className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1"><p className="font-bold text-slate-950">{item}</p><p className="mt-1 text-xs text-slate-500">{description}</p></div>
              <span className="text-2xl font-bold text-slate-900">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="grid gap-3 lg:grid-cols-[minmax(240px,1fr)_190px_190px_140px_190px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input aria-label="Search matters" value={query} onChange={(event) => updateQuery(event.target.value)} className="pl-9" placeholder="Search matters and negotiation memory..." />
          </div>
          <Select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by workflow">
            <option value="">All workflows</option>{matterCategories.map((value) => <option key={value}>{value}</option>)}
          </Select>
          <Select value={stage} onChange={(event) => setStage(event.target.value)} aria-label="Filter by stage">
            <option value="">All stages</option>{matterStages.map((value) => <option key={value}>{value}</option>)}
          </Select>
          <Select value={risk} onChange={(event) => setRisk(event.target.value)} aria-label="Filter by risk">
            <option value="">All risk</option>{riskLevels.map((value) => <option key={value}>{value}</option>)}
          </Select>
          <Select value={owner} onChange={(event) => setOwner(event.target.value)} aria-label="Filter by owner">
            <option value="">All owners</option>{owners.map((value) => <option key={value}>{value}</option>)}
          </Select>
          <div className="flex rounded-lg border border-slate-200 p-1">
            <button onClick={() => setView("grid")} className={`rounded-md p-2 ${view === "grid" ? "bg-slate-100 text-slate-900" : "text-slate-400"}`} aria-label="Grid view"><LayoutGrid className="h-4 w-4" /></button>
            <button onClick={() => setView("list")} className={`rounded-md p-2 ${view === "list" ? "bg-slate-100 text-slate-900" : "text-slate-400"}`} aria-label="List view"><List className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><SlidersHorizontal className="h-3.5 w-3.5" /> Showing {filtered.length} of {data.matters.length} matters</div>
      </div>

      {filtered.length ? (
        <div className={view === "grid" ? "grid gap-4 xl:grid-cols-2" : "space-y-4"}>
          {filtered.map((matter) => (
            <MatterCard
              key={matter.id}
              matter={matter}
              openIssues={data.negotiationEntries.filter((entry) => entry.matterId === matter.id && !["Closed", "Accepted", "Rejected"].includes(entry.status)).length}
              documents={data.documents.filter((document) => document.matterId === matter.id).length}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={data.matters.length ? "No matters match these filters" : "No matters yet"}
          description={data.matters.length ? "Try a broader search or clear one of the portfolio filters." : "Create an agreement negotiation or debt recovery matter to begin."}
          action={data.matters.length
            ? <Button variant="outline" onClick={() => { updateQuery(""); setCategory(""); setStage(""); setRisk(""); setOwner(""); }}>Clear filters</Button>
            : <Button variant="accent" onClick={() => setSearchParams({ new: "1" })}><Plus className="h-4 w-4" /> Create first matter</Button>}
        />
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) closeDialog(); }} title="Create a matter" description="Choose the workflow first. The workspace will adapt for an agreement negotiation or a debt recovery claim." width="xl">
        <MatterForm onSave={saveMatter} onCancel={closeDialog} />
      </Dialog>
    </>
  );
}
