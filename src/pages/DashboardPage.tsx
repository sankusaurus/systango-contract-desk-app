import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  FileCheck2,
  HandCoins,
  Scale,
  ShieldAlert,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { MatterCard } from "../components/MatterCard";
import { PageHeader } from "../components/PageHeader";
import { Badge, RiskBadge, StatusBadge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { formatDate, isOverdue, riskWeight } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";

export function DashboardPage() {
  const { data } = useAppStore();
  const active = data.matters.filter((matter) => matter.status === "Active");
  const agreementMatters = data.matters.filter((matter) => matter.matterCategory === "Agreement Negotiation");
  const recoveryMatters = data.matters.filter((matter) => matter.matterCategory === "Debt Recovery");
  const awaitingCounterparty = data.negotiationEntries.filter((entry) => entry.status === "Pending Counterparty");
  const awaitingApproval = data.approvals.filter((approval) => ["Draft", "Pending", "Not Sent", "Sent"].includes(approval.status));
  const highRisk = data.matters.filter((matter) => ["High", "Critical"].includes(matter.riskLevel));
  const executionPending = data.matters.filter((matter) => matter.stage === "Execution Copy Sent");
  const currentMonth = new Date().toISOString().slice(0, 7);
  const signedThisMonth = data.matters.filter((matter) => matter.signedDate.startsWith(currentMonth));
  const openRisks = data.risks.filter((risk) => risk.status === "Open").sort((a, b) => riskWeight(b.riskLevel) - riskWeight(a.riskLevel));
  const overdueTasks = data.tasks.filter((task) => task.status !== "Done" && isOverdue(task.dueDate));

  const stats = [
    { label: "Active matters", value: active.length, icon: Scale, tone: "bg-sky-50 text-sky-700" },
    { label: "Debt recoveries", value: recoveryMatters.length, icon: HandCoins, tone: "bg-amber-50 text-amber-700" },
    { label: "Awaiting counterparty", value: awaitingCounterparty.length, icon: UsersRound, tone: "bg-violet-50 text-violet-700" },
    { label: "Pending decisions", value: awaitingApproval.length, icon: Clock3, tone: "bg-violet-50 text-violet-700" },
    { label: "High-risk matters", value: highRisk.length, icon: ShieldAlert, tone: "bg-red-50 text-red-700" },
    { label: "Execution pending", value: executionPending.length, icon: FileCheck2, tone: "bg-teal-50 text-teal-700" },
    { label: "Signed this month", value: signedThisMonth.length, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
  ];

  const riskCounts = ["Critical", "High", "Medium", "Low"].map((level) => ({
    level,
    count: data.risks.filter((risk) => risk.riskLevel === level && risk.status === "Open").length,
  }));

  return (
    <>
      <PageHeader
        eyebrow="Legal operations"
        title="Control what moves next."
        description="Agreement negotiations and debt recovery matters are separated, while risks, decisions, and actions remain visible in one portfolio."
        actions={<Button asChild variant="outline"><Link to="/matters">View all matters <ArrowRight className="h-4 w-4" /></Link></Button>}
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="p-4">
            <div className={`mb-4 flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><Icon className="h-4 w-4" /></div>
            <p className="text-2xl font-bold text-slate-950">{value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
          </Card>
        ))}
      </section>

      {!data.matters.length ? (
        <div className="mt-9">
          <EmptyState
            title="Your workspace is ready"
            description="Create your first agreement negotiation or debt recovery matter. No sample clients or records are included."
            action={<Button asChild variant="accent"><Link to="/matters?new=1">Create first matter</Link></Button>}
          />
        </div>
      ) : (
        <>
      <section className="mt-9">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Agreement negotiations</h2>
            <p className="mt-1 text-sm text-slate-500">Drafts, positions, decisions, and execution readiness.</p>
          </div>
          <Link to="/matters" className="text-sm font-semibold text-teal-700 hover:text-teal-800">All matters</Link>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          {[...agreementMatters]
            .sort((a, b) => riskWeight(b.riskLevel) - riskWeight(a.riskLevel))
            .map((matter) => (
              <MatterCard
                key={matter.id}
                matter={matter}
                openIssues={data.negotiationEntries.filter((entry) => entry.matterId === matter.id && !["Closed", "Accepted", "Rejected"].includes(entry.status)).length}
                documents={data.documents.filter((document) => document.matterId === matter.id).length}
              />
            ))}
        </div>
      </section>

      <section className="mt-9">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-950">Debt recovery</h2>
            <p className="mt-1 text-sm text-slate-500">Claims, evidence, demands, authority, and recovery actions.</p>
          </div>
          <Link to="/matters" className="text-sm font-semibold text-teal-700 hover:text-teal-800">View recovery matters</Link>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          {[...recoveryMatters]
            .sort((a, b) => riskWeight(b.riskLevel) - riskWeight(a.riskLevel))
            .map((matter) => (
              <MatterCard
                key={matter.id}
                matter={matter}
                openIssues={data.negotiationEntries.filter((entry) => entry.matterId === matter.id && !["Closed", "Accepted", "Rejected"].includes(entry.status)).length}
                documents={data.documents.filter((document) => document.matterId === matter.id).length}
              />
            ))}
        </div>
      </section>

      <section className="mt-9 grid gap-5 xl:grid-cols-[1fr_1.25fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-950">Open risk pulse</h2>
              <p className="mt-1 text-xs text-slate-500">Risk volume and category concentration.</p>
            </div>
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-5 grid grid-cols-4 gap-2">
            {riskCounts.map(({ level, count }) => (
              <div key={level} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                <p className="text-xl font-bold text-slate-900">{count}</p>
                <p className="mt-1 text-[11px] font-semibold text-slate-500">{level}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-3">
            {openRisks.slice(0, 4).map((risk) => {
              const matter = data.matters.find((item) => item.id === risk.matterId);
              return (
                <Link key={risk.id} to={`/matters/${risk.matterId}?tab=risks`} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50">
                  <RiskBadge level={risk.riskLevel} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{risk.title}</p>
                    <p className="truncate text-xs text-slate-500">{matter?.clientName} · {risk.category}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300" />
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-950">Action queue</h2>
              <p className="mt-1 text-xs text-slate-500">Overdue work and decisions needing attention.</p>
            </div>
            <Link to="/tasks" className="text-xs font-semibold text-teal-700">Open task board</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {overdueTasks.length ? overdueTasks.map((task) => {
              const matter = data.matters.find((item) => item.id === task.matterId);
              return (
                <div key={task.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500 ring-4 ring-red-50" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{task.title}</p>
                    <p className="mt-1 text-xs text-slate-500">{matter?.clientName} · Due {formatDate(task.dueDate)}</p>
                  </div>
                  <Badge>{task.owner || "Unassigned"}</Badge>
                </div>
              );
            }) : (
              <div className="p-8 text-center text-sm text-slate-500">No overdue tasks. Nicely controlled.</div>
            )}
            {awaitingApproval.slice(0, 3).map((approval) => {
              const matter = data.matters.find((item) => item.id === approval.matterId);
              return (
                <div key={approval.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="h-2.5 w-2.5 rounded-full bg-amber-500 ring-4 ring-amber-50" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">{approval.approvalItem}</p>
                    <p className="mt-1 text-xs text-slate-500">{matter?.clientName} · {approval.approver || "Approver not set"}</p>
                  </div>
                  <StatusBadge>{approval.status}</StatusBadge>
                </div>
              );
            })}
          </div>
        </Card>
      </section>
        </>
      )}
    </>
  );
}
