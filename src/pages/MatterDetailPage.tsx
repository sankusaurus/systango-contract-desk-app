import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CheckSquare2,
  Circle,
  CircleDollarSign,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  FileText,
  MessageSquareText,
  Plus,
  Scale,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { EmptyState } from "../components/EmptyState";
import {
  ApprovalForm,
  ClausePositionForm,
  DocumentForm,
  MatterForm,
  NegotiationForm,
  RiskForm,
  TaskForm,
} from "../components/forms/EntityForms";
import { Badge, RiskBadge, StatusBadge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Dialog } from "../components/ui/dialog";
import { Select } from "../components/ui/select";
import { formatCurrency, formatDate, isOverdue, safeUrl } from "../lib/utils";
import { useAppStore } from "../store/useAppStore";
import {
  negotiationStatuses,
  riskLevels,
  taskStatuses,
  type Approval,
  type ClausePosition,
  type ContractDocument,
  type Matter,
  type NegotiationEntry,
  type Risk,
  type Task,
} from "../types";

const agreementTabs = [
  { id: "overview", label: "Overview" },
  { id: "documents", label: "Documents" },
  { id: "timeline", label: "Negotiation Timeline" },
  { id: "clauses", label: "Clause Matrix" },
  { id: "risks", label: "Risk Register" },
  { id: "approvals", label: "Decisions" },
  { id: "tasks", label: "Tasks" },
  { id: "notes", label: "Notes" },
] as const;
const recoveryTabs = [
  { id: "overview", label: "Overview" },
  { id: "documents", label: "Evidence" },
  { id: "timeline", label: "Recovery Log" },
  { id: "risks", label: "Risk Register" },
  { id: "approvals", label: "Authority" },
  { id: "tasks", label: "Actions" },
  { id: "notes", label: "Notes" },
] as const;
type TabId = (typeof agreementTabs)[number]["id"];

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div><h2 className="text-lg font-bold text-slate-950">{title}</h2><p className="mt-1 text-sm text-slate-500">{description}</p></div>
      {action}
    </div>
  );
}

function ConfirmDelete({
  open,
  title,
  description,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onCancel(); }} title={title} description={description} width="md">
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button variant="destructive" onClick={onConfirm}>Delete</Button>
      </div>
    </Dialog>
  );
}

export function MatterDetailPage() {
  const { matterId = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, saveEntity, deleteEntity, deleteMatter: deleteMatterWithRelations } = useAppStore();
  const matter = data.matters.find((item) => item.id === matterId);
  const isRecovery = matter?.matterCategory === "Debt Recovery";
  const tabs = isRecovery ? recoveryTabs : agreementTabs;
  const requestedTab = searchParams.get("tab") as TabId | null;
  const activeTab = tabs.some((tab) => tab.id === requestedTab) ? requestedTab! : "overview";
  const [editMatter, setEditMatter] = useState(false);
  const [deleteMatter, setDeleteMatter] = useState(false);
  const [editingDocument, setEditingDocument] = useState<ContractDocument | "new" | null>(null);
  const [editingNegotiation, setEditingNegotiation] = useState<NegotiationEntry | "new" | null>(null);
  const [editingClause, setEditingClause] = useState<ClausePosition | "new" | null>(null);
  const [editingRisk, setEditingRisk] = useState<Risk | "new" | null>(null);
  const [editingApproval, setEditingApproval] = useState<Approval | "new" | null>(null);
  const [editingTask, setEditingTask] = useState<Task | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ collection: "documents" | "negotiationEntries" | "clausePositions" | "risks" | "approvals" | "tasks"; id: string; title: string } | null>(null);
  const [timelineStatus, setTimelineStatus] = useState("");
  const [timelineRisk, setTimelineRisk] = useState("");

  if (!matter) return <Navigate to="/matters" replace />;

  const documents = data.documents.filter((item) => item.matterId === matter.id);
  const negotiations = data.negotiationEntries.filter((item) => item.matterId === matter.id);
  const clauses = data.clausePositions.filter((item) => item.matterId === matter.id);
  const risks = data.risks.filter((item) => item.matterId === matter.id);
  const approvals = data.approvals.filter((item) => item.matterId === matter.id);
  const tasks = data.tasks.filter((item) => item.matterId === matter.id);
  const openIssues = negotiations.filter((entry) => !["Closed", "Accepted", "Rejected"].includes(entry.status));
  const latestDocument = [...documents].sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))[0];
  const workflowChecklist = isRecovery
    ? [
        { label: "Claim evidence linked", complete: documents.length > 0, tab: "documents" as TabId },
        { label: "Recovery activity recorded", complete: negotiations.length > 0, tab: "timeline" as TabId },
        { label: "Risk and evidence gaps assessed", complete: risks.length > 0, tab: "risks" as TabId },
        { label: "Authority to proceed captured", complete: approvals.some((item) => item.status.includes("Approved")), tab: "approvals" as TabId },
        { label: "Next recovery action assigned", complete: tasks.some((item) => item.status !== "Done"), tab: "tasks" as TabId },
      ]
    : [
        { label: "Current agreement version linked", complete: documents.length > 0, tab: "documents" as TabId },
        { label: "Open asks and positions recorded", complete: negotiations.length > 0, tab: "timeline" as TabId },
        { label: "Material clauses mapped", complete: clauses.length > 0, tab: "clauses" as TabId },
        { label: "Risks assessed", complete: risks.length > 0, tab: "risks" as TabId },
        { label: "Required decisions resolved", complete: !approvals.some((item) => ["Draft", "Pending", "Not Sent", "Sent"].includes(item.status)), tab: "approvals" as TabId },
        { label: "Execution action assigned", complete: tasks.some((item) => item.status !== "Done"), tab: "tasks" as TabId },
      ];

  const filteredNegotiations = [...negotiations]
    .filter((entry) => (!timelineStatus || entry.status === timelineStatus) && (!timelineRisk || entry.riskLevel === timelineRisk))
    .sort((a, b) => b.date.localeCompare(a.date));

  const changeTab = (tab: TabId) => setSearchParams(tab === "overview" ? {} : { tab });
  const saveMatter = (value: Matter) => { saveEntity("matters", value); setEditMatter(false); };
  const cascadeDeleteMatter = () => deleteMatterWithRelations(matter.id);

  const activeContent = {
    overview: (
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-950">{isRecovery ? "Recovery control summary" : "Agreement control summary"}</h2>
              <Badge className={isRecovery ? "border-amber-200 bg-amber-50 text-amber-700" : "border-sky-200 bg-sky-50 text-sky-700"}>{matter.matterType}</Badge>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{matter.summary || "No summary has been recorded."}</p>
            <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50/70 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700">Next action</p>
              <p className="mt-2 text-sm font-semibold leading-6 text-slate-900">{matter.nextAction || "No next action recorded."}</p>
            </div>
          </Card>
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-bold text-slate-950">{isRecovery ? "Recovery readiness" : "Agreement readiness"}</h2>
                <p className="mt-1 text-xs text-slate-500">A practical checklist for the next controlled move.</p>
              </div>
              <span className="text-sm font-bold text-teal-700">{workflowChecklist.filter((item) => item.complete).length}/{workflowChecklist.length}</span>
            </div>
            <div className="grid gap-px bg-slate-100 sm:grid-cols-2">
              {workflowChecklist.map((item) => (
                <button key={item.label} onClick={() => changeTab(item.tab)} className="flex items-center gap-3 bg-white px-5 py-3.5 text-left transition hover:bg-slate-50">
                  {item.complete ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <Circle className="h-4 w-4 shrink-0 text-slate-300" />}
                  <span className={`text-sm font-medium ${item.complete ? "text-slate-700" : "text-slate-500"}`}>{item.label}</span>
                </button>
              ))}
            </div>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: isRecovery ? "Open recovery items" : "Open positions", value: openIssues.length, icon: MessageSquareText, tab: "timeline" as TabId },
              { label: isRecovery ? "Evidence files" : "Documents", value: documents.length, icon: FileText, tab: "documents" as TabId },
              { label: "Open risks", value: risks.filter((risk) => risk.status === "Open").length, icon: AlertTriangle, tab: "risks" as TabId },
              { label: isRecovery ? "Pending authority" : "Pending decisions", value: approvals.filter((approval) => ["Draft", "Pending", "Not Sent", "Sent"].includes(approval.status)).length, icon: ShieldCheck, tab: "approvals" as TabId },
              { label: isRecovery ? "Open actions" : "Open tasks", value: tasks.filter((task) => task.status !== "Done").length, icon: CheckSquare2, tab: "tasks" as TabId },
              ...(!isRecovery ? [{ label: "Clause positions", value: clauses.length, icon: Scale, tab: "clauses" as TabId }] : []),
            ].map(({ label, value, icon: Icon, tab }) => (
              <button key={label} onClick={() => changeTab(tab)} className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:border-teal-300">
                <Icon className="h-5 w-5 text-teal-700" /><p className="mt-4 text-2xl font-bold text-slate-950">{value}</p><p className="mt-1 text-xs font-medium text-slate-500">{label}</p>
              </button>
            ))}
          </div>
          <Card className="overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-slate-950">{isRecovery ? "Current recovery position" : "Current negotiation positions"}</h2></div>
            {openIssues.length ? (
              <div className="divide-y divide-slate-100">
                {openIssues.slice(0, 4).map((entry) => (
                  <button key={entry.id} onClick={() => changeTab("timeline")} className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-slate-50">
                    <RiskBadge level={entry.riskLevel} />
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-800">{entry.issue}</p><p className="mt-1 truncate text-xs text-slate-500">{entry.systangoPosition || "Systango position not recorded"}</p></div>
                    <StatusBadge>{entry.status}</StatusBadge>
                  </button>
                ))}
              </div>
            ) : <div className="p-8 text-center text-sm text-slate-500">{isRecovery ? "No open recovery items." : "No open negotiation issues."}</div>}
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-bold text-slate-950">Matter facts</h2>
            <dl className="mt-4 space-y-4">
              {[
                ["Legal owner", matter.legalOwner],
                ["Commercial owner", matter.commercialOwner || "Not assigned"],
                ["Delivery owner", matter.deliveryOwner || "Not assigned"],
                ["Finance owner", matter.financeOwner || "Not assigned"],
                ["Systango entity", matter.systangoEntity],
                [isRecovery ? "Debtor entity" : "Counterparty", matter.counterpartyEntity || "Not recorded"],
                ["Target close", formatDate(matter.targetCloseDate)],
                [isRecovery ? "Claim amount" : "Contract value", formatCurrency(matter.value, matter.currency)],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm last:border-0 last:pb-0">
                  <dt className="text-slate-500">{label}</dt><dd className="text-right font-semibold text-slate-800">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-slate-950">Current document</h2>
            {latestDocument ? (
              <div className="mt-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><FileText className="h-5 w-5" /></div>
                <p className="mt-3 text-sm font-bold text-slate-900">{latestDocument.documentName}</p>
                <p className="mt-1 text-xs text-slate-500">{latestDocument.version} · {latestDocument.status}</p>
                {safeUrl(latestDocument.link) ? <a href={latestDocument.link} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700">Open source <ExternalLink className="h-3.5 w-3.5" /></a> : null}
              </div>
            ) : <p className="mt-3 text-sm text-slate-500">No documents linked yet.</p>}
          </Card>
        </div>
      </div>
    ),
    documents: (
      <div>
        <SectionHeading
          title={isRecovery ? "Claim evidence and correspondence" : "Document links and versions"}
          description={isRecovery ? "Keep account schedules, invoices, correspondence, demands, and settlement drafts connected to the claim." : "Keep the current working version, counterparty redlines, clean copies, and execution files unambiguous."}
          action={<Button variant="accent" onClick={() => setEditingDocument("new")}><Plus className="h-4 w-4" /> {isRecovery ? "Add evidence" : "Add document"}</Button>}
        />
        {documents.length ? <Card className="overflow-hidden"><div className="divide-y divide-slate-100">{[...documents].sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)).map((document) => (
          <div key={document.id} className="flex flex-col gap-4 p-5 md:flex-row md:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><FileText className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">{document.documentName}</p><p className="mt-1 text-xs text-slate-500">{document.documentType} · {document.version} · Added {formatDate(document.dateAdded)} · {document.owner || "No owner"}</p>{document.notes ? <p className="mt-2 text-sm text-slate-600">{document.notes}</p> : null}</div>
            <StatusBadge>{document.status}</StatusBadge>
            <div className="flex gap-2">
              {safeUrl(document.link) ? <Button asChild variant="outline" size="sm"><a href={document.link} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5" /> Open</a></Button> : <Button variant="outline" size="sm" disabled aria-label={`${document.documentName}: no valid link recorded`} title="No valid link recorded">No link</Button>}
              <Button variant="ghost" size="icon" onClick={() => setEditingDocument(document)} title="Edit document"><Edit3 className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setPendingDelete({ collection: "documents", id: document.id, title: document.documentName })} title="Delete document"><Trash2 className="h-4 w-4 text-red-500" /></Button>
            </div>
          </div>
        ))}</div></Card> : <EmptyState title="No documents linked" description="Add the working draft or document folder so the current source is always clear." action={<Button variant="accent" onClick={() => setEditingDocument("new")}>Add first document</Button>} />}
      </div>
    ),
    timeline: (
      <div>
        <SectionHeading
          title={isRecovery ? "Recovery activity log" : "Negotiation timeline"}
          description={isRecovery ? "Record demands, debtor responses, account disputes, settlement positions, and escalation activity." : "A chronological memory of asks, positions, rationale, decisions, and final outcomes."}
          action={<Button variant="accent" onClick={() => setEditingNegotiation("new")}><Plus className="h-4 w-4" /> Add entry</Button>}
        />
        <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:max-w-xl">
          <Select aria-label="Filter timeline by status" value={timelineStatus} onChange={(event) => setTimelineStatus(event.target.value)}><option value="">All statuses</option>{negotiationStatuses.map((value) => <option key={value}>{value}</option>)}</Select>
          <Select aria-label="Filter timeline by risk" value={timelineRisk} onChange={(event) => setTimelineRisk(event.target.value)}><option value="">All risk levels</option>{riskLevels.map((value) => <option key={value}>{value}</option>)}</Select>
        </div>
        {filteredNegotiations.length ? <div className="relative space-y-4 before:absolute before:bottom-5 before:left-[23px] before:top-5 before:w-px before:bg-slate-200">
          {filteredNegotiations.map((entry) => (
            <div key={entry.id} className="relative pl-12">
              <div className={`absolute left-4 top-6 z-10 h-4 w-4 rounded-full border-4 border-slate-50 ${["Closed", "Accepted"].includes(entry.status) ? "bg-emerald-500" : entry.status === "Escalated" ? "bg-red-500" : "bg-teal-500"}`} />
              <Card className={`p-5 ${["Closed", "Accepted"].includes(entry.status) ? "bg-slate-50/60" : ""}`}>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-950">{entry.issue}</h3><RiskBadge level={entry.riskLevel} /><StatusBadge>{entry.status}</StatusBadge></div><p className="mt-2 text-xs text-slate-500">{formatDate(entry.date)} · {entry.owner || "No owner"} {entry.relatedClause ? `· ${entry.relatedClause}` : ""}</p></div>
                  <div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => setEditingNegotiation(entry)} title="Edit timeline entry"><Edit3 className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setPendingDelete({ collection: "negotiationEntries", id: entry.id, title: entry.issue })} title="Delete timeline entry"><Trash2 className="h-4 w-4 text-red-500" /></Button></div>
                </div>
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Counterparty ask</p><p className="mt-2 text-sm leading-6 text-slate-700">{entry.counterpartyAsk || "Not recorded."}</p></div>
                  <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4"><p className="text-[11px] font-bold uppercase tracking-wide text-teal-700">Systango position</p><p className="mt-2 text-sm leading-6 text-slate-800">{entry.systangoPosition || "Not recorded."}</p></div>
                </div>
                {(entry.rationale || entry.finalAgreedPosition) ? <div className="mt-4 grid gap-4 lg:grid-cols-2">{entry.rationale ? <div><p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Rationale</p><p className="mt-2 text-sm leading-6 text-slate-600">{entry.rationale}</p></div> : null}{entry.finalAgreedPosition ? <div><p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">Final agreed position</p><p className="mt-2 text-sm leading-6 text-slate-700">{entry.finalAgreedPosition}</p></div> : null}</div> : null}
                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">{entry.followUpDate ? <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Follow up {formatDate(entry.followUpDate)}</span> : null}{safeUrl(entry.sourceLink) ? <a href={entry.sourceLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-teal-700"><ExternalLink className="h-3.5 w-3.5" /> Source</a> : null}</div>
              </Card>
            </div>
          ))}
        </div> : <EmptyState title={isRecovery ? "No recovery activity" : "No timeline entries"} description={isRecovery ? "Record the first demand, response, or account issue." : "Record the first material ask, the position taken, and why."} action={<Button variant="accent" onClick={() => setEditingNegotiation("new")}>Add first entry</Button>} />}
      </div>
    ),
    clauses: (
      <div>
        <SectionHeading title="Clause positions" description="Track the preferred, fallback, and finally agreed position for each negotiated clause." action={<Button variant="accent" onClick={() => setEditingClause("new")}><Plus className="h-4 w-4" /> Add clause</Button>} />
        {clauses.length ? <div className="grid gap-4 xl:grid-cols-2">{clauses.map((clause) => (
          <Card key={clause.id} className="p-5">
            <div className="flex items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-950">{clause.clauseName}</h3><RiskBadge level={clause.riskLevel} /></div><div className="mt-2 flex gap-2"><StatusBadge>{clause.status}</StatusBadge>{clause.approvalRequired ? <Badge className="border-violet-200 bg-violet-50 text-violet-700">Approval required</Badge> : null}</div></div><div className="flex"><Button variant="ghost" size="icon" onClick={() => setEditingClause(clause)} title="Edit clause"><Edit3 className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setPendingDelete({ collection: "clausePositions", id: clause.id, title: clause.clauseName })} title="Delete clause"><Trash2 className="h-4 w-4 text-red-500" /></Button></div></div>
            <div className="mt-5 space-y-4 text-sm"><div><p className="text-[11px] font-bold uppercase text-slate-400">Counterparty ask</p><p className="mt-1 leading-6 text-slate-600">{clause.counterpartyAsk || "Not recorded."}</p></div><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-xl bg-teal-50 p-3"><p className="text-[11px] font-bold uppercase text-teal-700">Preferred</p><p className="mt-1 leading-5 text-slate-700">{clause.preferredPosition || "Not recorded."}</p></div><div className="rounded-xl bg-amber-50 p-3"><p className="text-[11px] font-bold uppercase text-amber-700">Fallback</p><p className="mt-1 leading-5 text-slate-700">{clause.fallbackPosition || "Not recorded."}</p></div></div>{clause.finalPosition ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3"><p className="text-[11px] font-bold uppercase text-emerald-700">Final position</p><p className="mt-1 leading-5 text-slate-700">{clause.finalPosition}</p></div> : null}</div>
          </Card>
        ))}</div> : <EmptyState title="No clause positions" description="Add the first clause-level position to preserve preferred and fallback language." action={<Button variant="accent" onClick={() => setEditingClause("new")}>Add clause position</Button>} />}
      </div>
    ),
    risks: (
      <div>
        <SectionHeading title="Matter risk register" description="Surface unresolved legal and commercial exposure, proposed mitigations, and approval requirements." action={<Button variant="accent" onClick={() => setEditingRisk("new")}><Plus className="h-4 w-4" /> Add risk</Button>} />
        {risks.length ? <div className="space-y-4">{risks.map((risk) => (
          <Card key={risk.id} className={`p-5 ${risk.riskLevel === "Critical" ? "border-red-300" : risk.riskLevel === "High" ? "border-orange-300" : ""}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-950">{risk.title}</h3><RiskBadge level={risk.riskLevel} /><StatusBadge>{risk.status}</StatusBadge>{risk.approvalRequired ? <Badge className="border-violet-200 bg-violet-50 text-violet-700">Approval required</Badge> : null}</div><p className="mt-2 text-xs text-slate-500">{risk.category} · {risk.clauseReference || "No clause reference"}</p></div><div className="flex"><Button variant="ghost" size="icon" onClick={() => setEditingRisk(risk)} title="Edit risk"><Edit3 className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setPendingDelete({ collection: "risks", id: risk.id, title: risk.title })} title="Delete risk"><Trash2 className="h-4 w-4 text-red-500" /></Button></div></div>
            <div className="mt-4 grid gap-4 lg:grid-cols-3"><div><p className="text-[11px] font-bold uppercase text-slate-400">Risk summary</p><p className="mt-1 text-sm leading-6 text-slate-600">{risk.summary || "Not recorded."}</p></div><div><p className="text-[11px] font-bold uppercase text-slate-400">Commercial impact</p><p className="mt-1 text-sm leading-6 text-slate-600">{risk.commercialImpact || "Not recorded."}</p></div><div><p className="text-[11px] font-bold uppercase text-teal-700">Proposed fix</p><p className="mt-1 text-sm leading-6 text-slate-700">{risk.proposedFix || "Not recorded."}</p></div></div>
          </Card>
        ))}</div> : <EmptyState title="No risks recorded" description="Add a risk when a clause, dependency, or commercial position needs visibility or approval." action={<Button variant="accent" onClick={() => setEditingRisk("new")}>Add first risk</Button>} />}
      </div>
    ),
    approvals: (
      <div>
        <SectionHeading
          title={isRecovery ? "Authority and settlement decisions" : "Internal decision requests"}
          description={isRecovery ? "Capture authority to issue demands, accept payment plans, settle, or escalate." : "Ask one clear question, assign a decision owner, set a due date, and record the outcome."}
          action={<Button variant="accent" onClick={() => setEditingApproval("new")}><Plus className="h-4 w-4" /> New decision request</Button>}
        />
        {approvals.length ? <div className="space-y-4">{approvals.map((approval) => (
          <Card key={approval.id} className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-slate-950">{approval.approvalItem}</h3>
                  <StatusBadge>{approval.status}</StatusBadge>
                  <Badge>{approval.requestType}</Badge>
                </div>
                <p className="mt-2 text-xs text-slate-500">Decision owner: {approval.approver} · Due {formatDate(approval.dueDate)}{approval.relatedClause ? ` · ${approval.relatedClause}` : ""}</p>
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">Decision required</p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-slate-800">{approval.decisionNeeded}</p>
                </div>
                {approval.conditions ? <p className="mt-3 text-sm leading-6 text-emerald-800"><span className="font-semibold">Conditions:</span> {approval.conditions}</p> : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Select className="w-44" value={approval.status} onChange={(event) => saveEntity("approvals", { ...approval, status: event.target.value as Approval["status"], approvalDate: ["Approved", "Approved with Conditions", "Rejected"].includes(event.target.value) ? new Date().toISOString().slice(0, 10) : approval.approvalDate })}>
                  {["Draft", "Pending", "Approved", "Approved with Conditions", "Rejected", "Withdrawn"].map((value) => <option key={value}>{value}</option>)}
                </Select>
                <Button variant="ghost" size="icon" onClick={() => setEditingApproval(approval)} title="Edit decision request"><Edit3 className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => setPendingDelete({ collection: "approvals", id: approval.id, title: approval.approvalItem })} title="Delete decision request"><Trash2 className="h-4 w-4 text-red-500" /></Button>
              </div>
            </div>
          </Card>
        ))}</div> : <EmptyState title="No decision requests" description="Create a request when a concession, risk, settlement, or escalation needs explicit authority." action={<Button variant="accent" onClick={() => setEditingApproval("new")}>Create first decision request</Button>} />}
      </div>
    ),
    tasks: (
      <div>
        <SectionHeading title="Matter tasks" description="Keep legal, commercial, delivery, and finance actions connected to the matter." action={<Button variant="accent" onClick={() => setEditingTask("new")}><Plus className="h-4 w-4" /> Add task</Button>} />
        {tasks.length ? <div className="space-y-3">{tasks.map((task) => (
          <Card key={task.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${task.status === "Done" ? "bg-emerald-50 text-emerald-700" : isOverdue(task.dueDate) ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}><ClipboardCheck className="h-5 w-5" /></div>
            <div className="min-w-0 flex-1"><p className={`font-semibold ${task.status === "Done" ? "text-slate-400 line-through" : "text-slate-900"}`}>{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.owner || "Unassigned"} · Due {formatDate(task.dueDate)} {task.linkedClause ? `· ${task.linkedClause}` : ""}</p></div>
            <Badge className={task.priority === "Urgent" ? "border-red-200 bg-red-50 text-red-700" : ""}>{task.priority}</Badge>
            <Select className="w-36" value={task.status} onChange={(event) => saveEntity("tasks", { ...task, status: event.target.value as Task["status"] })}>{taskStatuses.map((value) => <option key={value}>{value}</option>)}</Select>
            <div className="flex"><Button variant="ghost" size="icon" onClick={() => setEditingTask(task)} title="Edit task"><Edit3 className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setPendingDelete({ collection: "tasks", id: task.id, title: task.title })} title="Delete task"><Trash2 className="h-4 w-4 text-red-500" /></Button></div>
          </Card>
        ))}</div> : <EmptyState title="No tasks for this matter" description="Create the next action and assign it to the right owner." action={<Button variant="accent" onClick={() => setEditingTask("new")}>Add first task</Button>} />}
      </div>
    ),
    notes: (
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5"><div className="flex items-center justify-between"><h2 className="font-bold text-slate-950">Matter narrative</h2><Button variant="ghost" size="sm" onClick={() => setEditMatter(true)}><Edit3 className="h-3.5 w-3.5" /> Edit</Button></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">{matter.summary || "No matter narrative recorded."}</p></Card>
        <Card className="p-5"><h2 className="font-bold text-slate-950">Decision rationale</h2><div className="mt-4 space-y-4">{negotiations.filter((entry) => entry.rationale).map((entry) => <div key={entry.id} className="border-b border-slate-100 pb-4 last:border-0"><p className="text-sm font-semibold text-slate-800">{entry.issue}</p><p className="mt-1 text-sm leading-6 text-slate-600">{entry.rationale}</p></div>)}{!negotiations.some((entry) => entry.rationale) ? <p className="text-sm text-slate-500">No rationale has been captured yet.</p> : null}</div></Card>
      </div>
    ),
  }[activeTab];

  return (
    <>
      <Link to="/matters" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Back to matters</Link>
      <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="mb-3"><Badge className={isRecovery ? "border-amber-200 bg-amber-50 text-amber-700" : "border-sky-200 bg-sky-50 text-sky-700"}>{matter.matterCategory}</Badge></div>
              <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{matter.clientName}</h1><RiskBadge level={matter.riskLevel} /><StatusBadge>{matter.stage}</StatusBadge></div>
              <p className="mt-2 text-sm text-slate-500">{matter.counterpartyEntity || matter.matterType} · {matter.systangoEntity}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" /> {matter.legalOwner}</span><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> Target {formatDate(matter.targetCloseDate)}</span><span className="inline-flex items-center gap-1.5"><CircleDollarSign className="h-3.5 w-3.5" /> {formatCurrency(matter.value, matter.currency)}</span></div>
            </div>
            <div className="flex gap-2"><Button variant="outline" onClick={() => setEditMatter(true)}><Edit3 className="h-4 w-4" /> Edit matter</Button><Button variant="ghost" size="icon" onClick={() => setDeleteMatter(true)} title="Delete matter"><Trash2 className="h-4 w-4 text-red-500" /></Button></div>
          </div>
        </div>
        <div className="overflow-x-auto border-t border-slate-100 px-3">
          <div className="flex min-w-max gap-1">{tabs.map((tab) => <button key={tab.id} onClick={() => changeTab(tab.id)} className={`border-b-2 px-3 py-3 text-xs font-semibold transition ${activeTab === tab.id ? "border-teal-600 text-teal-700" : "border-transparent text-slate-500 hover:text-slate-900"}`}>{tab.label}</button>)}</div>
        </div>
      </div>

      <div className="mt-6">{activeContent}</div>

      <Dialog open={editMatter} onOpenChange={setEditMatter} title={`Edit ${isRecovery ? "debt recovery" : "agreement"} matter`} width="xl"><MatterForm initial={matter} onSave={saveMatter} onCancel={() => setEditMatter(false)} /></Dialog>
      <Dialog open={editingDocument !== null} onOpenChange={(open) => { if (!open) setEditingDocument(null); }} title={editingDocument === "new" ? (isRecovery ? "Add evidence" : "Add document") : (isRecovery ? "Edit evidence" : "Edit document")}><DocumentForm matterId={matter.id} initial={editingDocument && editingDocument !== "new" ? editingDocument : undefined} onSave={(value) => { saveEntity("documents", value); setEditingDocument(null); }} onCancel={() => setEditingDocument(null)} /></Dialog>
      <Dialog open={editingNegotiation !== null} onOpenChange={(open) => { if (!open) setEditingNegotiation(null); }} title={editingNegotiation === "new" ? (isRecovery ? "Add recovery activity" : "Add negotiation entry") : (isRecovery ? "Edit recovery activity" : "Edit negotiation entry")} width="xl"><NegotiationForm matterId={matter.id} initial={editingNegotiation && editingNegotiation !== "new" ? editingNegotiation : undefined} onSave={(value) => { saveEntity("negotiationEntries", value); setEditingNegotiation(null); }} onCancel={() => setEditingNegotiation(null)} /></Dialog>
      <Dialog open={editingClause !== null} onOpenChange={(open) => { if (!open) setEditingClause(null); }} title={editingClause === "new" ? "Add clause position" : "Edit clause position"} width="xl"><ClausePositionForm matterId={matter.id} initial={editingClause && editingClause !== "new" ? editingClause : undefined} onSave={(value) => { saveEntity("clausePositions", value); setEditingClause(null); }} onCancel={() => setEditingClause(null)} /></Dialog>
      <Dialog open={editingRisk !== null} onOpenChange={(open) => { if (!open) setEditingRisk(null); }} title={editingRisk === "new" ? "Add risk" : "Edit risk"} width="xl"><RiskForm matterId={matter.id} initial={editingRisk && editingRisk !== "new" ? editingRisk : undefined} onSave={(value) => { saveEntity("risks", value); setEditingRisk(null); }} onCancel={() => setEditingRisk(null)} /></Dialog>
      <Dialog open={editingApproval !== null} onOpenChange={(open) => { if (!open) setEditingApproval(null); }} title={editingApproval === "new" ? "Create decision request" : "Edit decision request"} width="xl"><ApprovalForm matterId={matter.id} initial={editingApproval && editingApproval !== "new" ? editingApproval : undefined} onSave={(value) => { saveEntity("approvals", value); setEditingApproval(null); }} onCancel={() => setEditingApproval(null)} /></Dialog>
      <Dialog open={editingTask !== null} onOpenChange={(open) => { if (!open) setEditingTask(null); }} title={editingTask === "new" ? "Add task" : "Edit task"} width="xl"><TaskForm matterId={matter.id} documents={documents} initial={editingTask && editingTask !== "new" ? editingTask : undefined} onSave={(value) => { saveEntity("tasks", value); setEditingTask(null); }} onCancel={() => setEditingTask(null)} /></Dialog>
      <ConfirmDelete open={deleteMatter} title={`Delete ${matter.clientName}?`} description="This permanently deletes the matter and all linked documents, issues, clauses, risks, approvals, and tasks." onCancel={() => setDeleteMatter(false)} onConfirm={cascadeDeleteMatter} />
      <ConfirmDelete open={pendingDelete !== null} title={`Delete ${pendingDelete?.title ?? "item"}?`} description="This action cannot be undone." onCancel={() => setPendingDelete(null)} onConfirm={() => { if (pendingDelete) deleteEntity(pendingDelete.collection, pendingDelete.id); setPendingDelete(null); }} />
    </>
  );
}
