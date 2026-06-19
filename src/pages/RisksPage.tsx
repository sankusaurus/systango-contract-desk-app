import { AlertTriangle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { Badge, RiskBadge, StatusBadge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { useAppStore } from "../store/useAppStore";
import { riskWeight } from "../lib/utils";

export function RisksPage() {
  const { data } = useAppStore();
  const risks = [...data.risks].sort((a, b) => riskWeight(b.riskLevel) - riskWeight(a.riskLevel));
  const categoryCounts = [...new Set(risks.map((risk) => risk.category))].map((category) => ({ category, count: risks.filter((risk) => risk.category === category && risk.status === "Open").length })).sort((a, b) => b.count - a.count);
  return (
    <>
      <PageHeader eyebrow="Portfolio exposure" title="Risk Register" description="Legal, commercial, and recovery risk across every matter, prioritised by unresolved impact." />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["Critical", "High", "Medium", "Low"].map((level) => <Card key={level} className="p-4"><RiskBadge level={level as "Critical" | "High" | "Medium" | "Low"} /><p className="mt-4 text-2xl font-bold text-slate-950">{risks.filter((risk) => risk.riskLevel === level && risk.status === "Open").length}</p><p className="mt-1 text-xs text-slate-500">Open {level.toLowerCase()} risks</p></Card>)}</div>
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        {risks.length ? <div className="space-y-4">{risks.map((risk) => { const matter = data.matters.find((item) => item.id === risk.matterId); return <Card key={risk.id} className="p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /><h2 className="font-bold text-slate-950">{risk.title}</h2><RiskBadge level={risk.riskLevel} /><StatusBadge>{risk.status}</StatusBadge></div><p className="mt-2 text-xs text-slate-500">{matter?.clientName} · {risk.category} · {risk.clauseReference || "No clause reference"}</p></div><Link to={`/matters/${risk.matterId}?tab=risks`} className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700">Open matter <ArrowRight className="h-3.5 w-3.5" /></Link></div><p className="mt-4 text-sm leading-6 text-slate-600">{risk.summary}</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-bold uppercase text-slate-400">Commercial impact</p><p className="mt-1 text-sm leading-5 text-slate-700">{risk.commercialImpact || "Not recorded."}</p></div><div className="rounded-xl bg-teal-50 p-3"><p className="text-[11px] font-bold uppercase text-teal-700">Proposed fix</p><p className="mt-1 text-sm leading-5 text-slate-700">{risk.proposedFix || "Not recorded."}</p></div></div></Card>; })}</div> : <EmptyState title="No risks recorded" description="Add risks from a matter workspace." />}
        <Card className="h-fit p-5"><h2 className="font-bold text-slate-950">Open risks by category</h2><div className="mt-4 space-y-3">{categoryCounts.map(({ category, count }) => <div key={category} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0"><Badge>{category}</Badge><span className="text-sm font-bold text-slate-800">{count}</span></div>)}</div></Card>
      </div>
    </>
  );
}
