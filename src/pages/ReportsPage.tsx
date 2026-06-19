import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, FileCheck2, ListChecks, ShieldCheck, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { Badge, RiskBadge, StatusBadge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { formatDate, isOverdue, riskWeight } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";

export function ReportsPage() {
  const { data } = useAppStore();
  const reports = [
    { label: "Open issues", value: data.negotiationEntries.filter((entry) => !["Closed", "Accepted", "Rejected"].includes(entry.status)).length, icon: ListChecks, tone: "text-sky-700 bg-sky-50" },
    { label: "High-risk clauses", value: data.clausePositions.filter((clause) => ["High", "Critical"].includes(clause.riskLevel)).length, icon: AlertTriangle, tone: "text-red-700 bg-red-50" },
    { label: "Awaiting counterparty", value: data.negotiationEntries.filter((entry) => entry.status === "Pending Counterparty").length, icon: UsersRound, tone: "text-violet-700 bg-violet-50" },
    { label: "Awaiting decision", value: data.approvals.filter((approval) => ["Draft", "Pending", "Not Sent", "Sent"].includes(approval.status)).length, icon: ShieldCheck, tone: "text-amber-700 bg-amber-50" },
    { label: "Execution pending", value: data.matters.filter((matter) => matter.stage === "Execution Copy Sent").length, icon: FileCheck2, tone: "text-teal-700 bg-teal-50" },
    { label: "Signed matters", value: data.matters.filter((matter) => matter.stage === "Signed").length, icon: CheckCircle2, tone: "text-emerald-700 bg-emerald-50" },
    { label: "Overdue tasks", value: data.tasks.filter((task) => task.status !== "Done" && isOverdue(task.dueDate)).length, icon: Clock3, tone: "text-orange-700 bg-orange-50" },
  ];
  const openIssues = data.negotiationEntries.filter((entry) => !["Closed", "Accepted", "Rejected"].includes(entry.status)).sort((a, b) => riskWeight(b.riskLevel) - riskWeight(a.riskLevel));
  const overdueTasks = data.tasks.filter((task) => task.status !== "Done" && isOverdue(task.dueDate));

  return (
    <>
      <PageHeader eyebrow="Operational reporting" title="Reports" description="Focused views for agreement bottlenecks, recovery exposure, signatures, decisions, and overdue work." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">{reports.map(({ label, value, icon: Icon, tone }) => <Card key={label} className="p-4"><div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon className="h-4 w-4" /></div><p className="mt-4 text-2xl font-bold text-slate-950">{value}</p><p className="mt-1 text-xs text-slate-500">{label}</p></Card>)}</div>
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-950">Open issues by matter</h2></div><div className="divide-y divide-slate-100">{openIssues.map((entry) => { const matter = data.matters.find((item) => item.id === entry.matterId); return <Link key={entry.id} to={`/matters/${entry.matterId}?tab=timeline`} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50"><RiskBadge level={entry.riskLevel} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-900">{entry.issue}</p><p className="mt-1 truncate text-xs text-slate-500">{matter?.clientName} · {entry.owner || "No owner"}</p></div><StatusBadge>{entry.status}</StatusBadge><ArrowRight className="h-4 w-4 text-slate-300" /></Link>; })}{!openIssues.length ? <p className="p-8 text-center text-sm text-slate-500">No open issues.</p> : null}</div></Card>
        <Card className="overflow-hidden"><div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-950">Tasks overdue</h2></div><div className="divide-y divide-slate-100">{overdueTasks.map((task) => { const matter = data.matters.find((item) => item.id === task.matterId); return <Link key={task.id} to={`/matters/${task.matterId}?tab=tasks`} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50"><div className="h-2.5 w-2.5 rounded-full bg-red-500 ring-4 ring-red-50" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-900">{task.title}</p><p className="mt-1 truncate text-xs text-slate-500">{matter?.clientName} · {task.owner || "No owner"}</p></div><Badge>Due {formatDate(task.dueDate)}</Badge></Link>; })}{!overdueTasks.length ? <p className="p-8 text-center text-sm text-slate-500">No overdue tasks.</p> : null}</div></Card>
      </div>
    </>
  );
}
