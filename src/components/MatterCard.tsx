import { ArrowRight, Clock3, FileText, HandCoins, MessageSquareText, Scale } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency, relativeDate } from "../lib/utils";
import type { Matter } from "../types";
import { Badge, RiskBadge, StatusBadge } from "./ui/badge";
import { Card } from "./ui/card";

export function MatterCard({
  matter,
  openIssues,
  documents,
}: {
  matter: Matter;
  openIssues: number;
  documents: number;
}) {
  const isRecovery = matter.matterCategory === "Debt Recovery";
  const WorkflowIcon = isRecovery ? HandCoins : Scale;
  return (
    <Card className="group overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-xl">
      <div className="border-b border-slate-100 p-5">
        <div className={`mb-4 inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${isRecovery ? "bg-amber-50 text-amber-700" : "bg-sky-50 text-sky-700"}`}>
          <WorkflowIcon className="h-3.5 w-3.5" /> {matter.matterCategory}
        </div>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link to={`/matters/${matter.id}`} className="truncate text-lg font-bold text-slate-950 hover:text-teal-700">
              {matter.clientName}
            </Link>
            <p className="mt-1 truncate text-xs font-medium text-slate-500">{matter.counterpartyEntity || matter.matterType}</p>
          </div>
          <RiskBadge level={matter.riskLevel} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge>{matter.stage}</StatusBadge>
          {matter.documentTypes.map((type) => <Badge key={type}>{type}</Badge>)}
        </div>
        <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">{matter.summary || "No matter summary yet."}</p>
      </div>
      <div className="grid grid-cols-2 gap-px bg-slate-100 text-xs">
        <div className="bg-white px-5 py-3">
          <span className="text-slate-400">{isRecovery ? "Claim amount" : "Contract value"}</span>
          <p className="mt-1 font-semibold text-slate-800">{formatCurrency(matter.value, matter.currency)}</p>
        </div>
        <div className="bg-white px-5 py-3">
          <span className="text-slate-400">Legal owner</span>
          <p className="mt-1 truncate font-semibold text-slate-800">{matter.legalOwner}</p>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Next action</p>
          <p className="mt-1 line-clamp-2 text-sm font-medium text-slate-800">{matter.nextAction || "No next action recorded."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5"><MessageSquareText className="h-3.5 w-3.5" />{openIssues} {isRecovery ? "recovery items" : "open positions"}</span>
          <span className="inline-flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />{documents} docs</span>
          <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" />{relativeDate(matter.updatedAt)}</span>
          <Link to={`/matters/${matter.id}`} className="ml-auto inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800">
            Open <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
