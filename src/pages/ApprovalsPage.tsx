import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  ExternalLink,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import { PageHeader } from "../components/PageHeader";
import { Badge, StatusBadge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Select } from "../components/ui/select";
import { formatDate, isOverdue, safeUrl } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";
import type { Approval } from "../types";

const pendingStatuses = ["Draft", "Pending", "Not Sent", "Sent"];

export function ApprovalsPage() {
  const { data, saveEntity } = useAppStore();
  const [filter, setFilter] = useState("Pending");

  const approvals = useMemo(
    () => [...data.approvals].sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999")),
    [data.approvals],
  );
  const visible = approvals.filter((approval) => {
    if (filter === "All") return true;
    if (filter === "Pending") return pendingStatuses.includes(approval.status);
    if (filter === "Decided") return ["Approved", "Approved with Conditions", "Rejected"].includes(approval.status);
    return approval.requestType === filter;
  });
  const pending = approvals.filter((approval) => pendingStatuses.includes(approval.status));
  const overdue = pending.filter((approval) => isOverdue(approval.dueDate));
  const decided = approvals.filter((approval) => ["Approved", "Approved with Conditions", "Rejected"].includes(approval.status));

  const updateStatus = (approval: Approval, status: Approval["status"]) => {
    saveEntity("approvals", {
      ...approval,
      status,
      approvalDate: ["Approved", "Approved with Conditions", "Rejected"].includes(status)
        ? new Date().toISOString().slice(0, 10)
        : "",
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="Decision queue"
        title="Internal decisions"
        description="Ask one clear question, route it to one owner, set a deadline, and preserve the decision with its conditions."
        actions={(
          <Select value={filter} onChange={(event) => setFilter(event.target.value)} className="min-w-48 bg-white">
            <option>Pending</option>
            <option>Decided</option>
            <option>All</option>
            <option>Commercial Concession</option>
            <option>Legal Risk Acceptance</option>
            <option>Pricing / Payment</option>
            <option>Delivery Commitment</option>
            <option>Debt Recovery Action</option>
          </Select>
        )}
      />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: "Awaiting decision", value: pending.length, icon: Clock3, tone: "bg-amber-50 text-amber-700" },
          { label: "Overdue", value: overdue.length, icon: XCircle, tone: "bg-red-50 text-red-700" },
          { label: "Decided", value: decided.length, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="flex items-center gap-4 p-4">
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-5 w-5" /></div>
            <div><p className="text-2xl font-bold text-slate-950">{value}</p><p className="text-xs font-medium text-slate-500">{label}</p></div>
          </Card>
        ))}
      </div>

      {visible.length ? (
        <div className="space-y-4">
          {visible.map((approval) => {
            const matter = data.matters.find((item) => item.id === approval.matterId);
            const isPending = pendingStatuses.includes(approval.status);
            const late = isPending && isOverdue(approval.dueDate);
            return (
              <Card key={approval.id} className={`overflow-hidden ${late ? "border-red-200" : ""}`}>
                <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-start">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${late ? "bg-red-50 text-red-700" : "bg-violet-50 text-violet-700"}`}>
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-slate-950">{approval.approvalItem}</h2>
                      <StatusBadge>{approval.status}</StatusBadge>
                      <Badge>{approval.requestType}</Badge>
                      {late ? <Badge className="border-red-200 bg-red-50 text-red-700">Overdue</Badge> : null}
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {matter?.clientName} · Decision owner: {approval.approver} · Due {formatDate(approval.dueDate)}
                    </p>
                    <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Decision required</p>
                      <p className="mt-2 text-sm font-semibold leading-6 text-slate-800">{approval.decisionNeeded}</p>
                    </div>
                    {approval.notes ? <p className="mt-3 text-sm leading-6 text-slate-600">{approval.notes}</p> : null}
                    {approval.conditions ? (
                      <div className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-900">
                        <span className="font-semibold">Decision conditions:</span> {approval.conditions}
                      </div>
                    ) : null}
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {approval.requestedBy ? <span>Requested by {approval.requestedBy}</span> : null}
                      {approval.relatedClause ? <span>· {approval.relatedClause}</span> : null}
                      {safeUrl(approval.sourceLink) ? <a href={approval.sourceLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-teal-700">Source <ExternalLink className="h-3.5 w-3.5" /></a> : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2 lg:w-56 lg:justify-end">
                    {isPending ? (
                      <>
                        <Button size="sm" variant="accent" onClick={() => updateStatus(approval, "Approved")}><CheckCircle2 className="h-3.5 w-3.5" /> Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => updateStatus(approval, "Rejected")}><XCircle className="h-3.5 w-3.5" /> Reject</Button>
                      </>
                    ) : null}
                    <Button asChild size="sm" variant="ghost">
                      <Link to={`/matters/${approval.matterId}?tab=approvals`}>Open matter <ArrowRight className="h-3.5 w-3.5" /></Link>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No decisions in this view" description="Decision requests are created from the relevant matter so their context stays attached." />
      )}
    </>
  );
}
