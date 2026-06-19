import { useState, type FormEvent } from "react";
import type { ZodType } from "zod";
import {
  approvalStatuses,
  approvalRequestTypes,
  agreementStages,
  debtRecoveryStages,
  documentStatuses,
  documentTypes,
  matterCategories,
  matterStatuses,
  negotiationStatuses,
  priorities,
  riskCategories,
  riskLevels,
  taskStatuses,
  type Approval,
  type ClauseLibraryEntry,
  type ClausePosition,
  type ContractDocument,
  type DocumentType,
  type Matter,
  type NegotiationEntry,
  type Risk,
  type Task,
} from "../../types";
import { createId } from "../../lib/utils";
import {
  approvalSchema,
  clauseLibrarySchema,
  clausePositionSchema,
  documentSchema,
  fieldErrors,
  matterSchema,
  negotiationSchema,
  riskSchema,
  taskSchema,
} from "../../lib/validation";
import { Button } from "../ui/button";
import { Field, FormGrid } from "../ui/forms";
import { Input } from "../ui/input";
import { Select } from "../ui/select";
import { Textarea } from "../ui/textarea";

const today = new Date().toISOString().slice(0, 10);
type FormErrors = Record<string, string>;

function validateAndSave<T>(
  schema: ZodType<T>,
  value: T,
  setErrors: (errors: FormErrors) => void,
  onSave: (value: T) => void,
) {
  const result = schema.safeParse(value);
  if (!result.success) {
    setErrors(fieldErrors(result.error));
    return;
  }
  setErrors({});
  onSave(result.data);
}

function clearError(errors: FormErrors, key: PropertyKey, setErrors: (errors: FormErrors) => void) {
  const field = String(key);
  if (!errors[field]) return;
  const next = { ...errors };
  delete next[field];
  setErrors(next);
}

function Actions({ onCancel, label = "Save" }: { onCancel: () => void; label?: string }) {
  return (
    <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
      <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      <Button type="submit" variant="accent">{label}</Button>
    </div>
  );
}

export function MatterForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Matter;
  onSave: (matter: Matter) => void;
  onCancel: () => void;
}) {
  const [matter, setMatter] = useState<Matter>(
    initial ?? {
      id: createId("matter"),
      matterCategory: "Agreement Negotiation",
      clientName: "",
      counterpartyEntity: "",
      systangoEntity: "Systango Technologies Ltd",
      matterType: "Technology Services",
      documentTypes: ["MSA"],
      stage: "Intake",
      riskLevel: "Low",
      commercialOwner: "",
      legalOwner: "",
      deliveryOwner: "",
      financeOwner: "",
      value: 0,
      currency: "GBP",
      startDate: today,
      targetCloseDate: "",
      signedDate: "",
      status: "Active",
      summary: "",
      nextAction: "",
      updatedAt: new Date().toISOString(),
    },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof Matter>(key: K, value: Matter[K]) => {
    setMatter((current) => ({ ...current, [key]: value }));
    clearError(errors, key, setErrors);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const candidate = { ...matter, updatedAt: new Date().toISOString() };
    validateAndSave(matterSchema, candidate, setErrors, onSave);
  };

  const toggleDocument = (documentType: DocumentType) => {
    const selected = matter.documentTypes.includes(documentType);
    const next = selected
      ? matter.documentTypes.filter((item) => item !== documentType)
      : [...matter.documentTypes, documentType];
    set("documentTypes", next.length ? next : [documentType]);
  };
  const isRecovery = matter.matterCategory === "Debt Recovery";
  const availableStages = isRecovery ? debtRecoveryStages : agreementStages;

  const changeCategory = (category: Matter["matterCategory"]) => {
    setMatter((current) => ({
      ...current,
      matterCategory: category,
      matterType: category === "Debt Recovery" ? "Debt Recovery" : current.matterType === "Debt Recovery" ? "Technology Services Agreement" : current.matterType,
      stage: category === "Debt Recovery" ? "Claim Review" : "Intake",
      documentTypes: category === "Debt Recovery" ? ["Recovery Agreement"] : current.documentTypes,
    }));
  };

  return (
    <form onSubmit={submit}>
      <Field label="Matter workflow" required className="mb-5">
        <div className="grid gap-3 sm:grid-cols-2">
          {matterCategories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => changeCategory(category)}
              className={`rounded-2xl border p-4 text-left transition ${
                matter.matterCategory === category
                  ? "border-teal-500 bg-teal-50 ring-2 ring-teal-100"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <span className="text-sm font-bold text-slate-900">{category}</span>
              <span className="mt-1 block text-xs leading-5 text-slate-500">
                {category === "Agreement Negotiation"
                  ? "Drafts, redlines, clause positions, risk, decisions, and execution."
                  : "Claim evidence, demand activity, authority, settlement, and recovery actions."}
              </span>
            </button>
          ))}
        </div>
      </Field>
      <FormGrid>
        <Field label={isRecovery ? "Debtor / account name" : "Client name"} required error={errors.clientName}>
          <Input value={matter.clientName} onChange={(e) => set("clientName", e.target.value)} placeholder={isRecovery ? "e.g. Outstanding customer account" : "e.g. Client name"} />
        </Field>
        <Field label={isRecovery ? "Debtor legal entity" : "Counterparty entity"}>
          <Input value={matter.counterpartyEntity} onChange={(e) => set("counterpartyEntity", e.target.value)} />
        </Field>
        <Field label="Systango entity" required error={errors.systangoEntity}>
          <Input value={matter.systangoEntity} onChange={(e) => set("systangoEntity", e.target.value)} />
        </Field>
        <Field label={isRecovery ? "Recovery type" : "Agreement type"} required error={errors.matterType}>
          <Input value={matter.matterType} onChange={(e) => set("matterType", e.target.value)} placeholder={isRecovery ? "Debt Recovery" : "MSA, SOW, NDA, services agreement..."} />
        </Field>
        <Field label="Stage" required error={errors.stage}>
          <Select value={matter.stage} onChange={(e) => set("stage", e.target.value as Matter["stage"])}>
            {availableStages.map((value) => <option key={value}>{value}</option>)}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={matter.status} onChange={(e) => set("status", e.target.value as Matter["status"])}>
            {matterStatuses.map((value) => <option key={value}>{value}</option>)}
          </Select>
        </Field>
        <Field label="Risk level">
          <Select value={matter.riskLevel} onChange={(e) => set("riskLevel", e.target.value as Matter["riskLevel"])}>
            {riskLevels.map((value) => <option key={value}>{value}</option>)}
          </Select>
        </Field>
        <Field label="Legal owner" required error={errors.legalOwner}>
          <Input value={matter.legalOwner} onChange={(e) => set("legalOwner", e.target.value)} />
        </Field>
        <Field label="Commercial owner">
          <Input value={matter.commercialOwner} onChange={(e) => set("commercialOwner", e.target.value)} />
        </Field>
        <Field label="Delivery owner">
          <Input value={matter.deliveryOwner} onChange={(e) => set("deliveryOwner", e.target.value)} />
        </Field>
        <Field label="Finance owner">
          <Input value={matter.financeOwner} onChange={(e) => set("financeOwner", e.target.value)} />
        </Field>
        <div className="grid grid-cols-[1fr_90px] gap-2">
          <Field label={isRecovery ? "Claim amount" : "Contract value"} error={errors.value}>
            <Input type="number" min="0" value={matter.value} onChange={(e) => set("value", Number(e.target.value))} />
          </Field>
          <Field label="Currency" error={errors.currency}>
            <Input value={matter.currency} maxLength={3} onChange={(e) => set("currency", e.target.value.toUpperCase())} />
          </Field>
        </div>
        <Field label="Start date" required error={errors.startDate}>
          <Input type="date" value={matter.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </Field>
        <Field label="Target close" error={errors.targetCloseDate}>
          <Input type="date" value={matter.targetCloseDate} onChange={(e) => set("targetCloseDate", e.target.value)} />
        </Field>
      </FormGrid>
      <Field label={isRecovery ? "Evidence and recovery documents" : "Agreement documents"} className="mt-4" error={errors.documentTypes}>
        <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          {documentTypes.map((value) => (
            <label key={value} className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200">
              <input type="checkbox" checked={matter.documentTypes.includes(value)} onChange={() => toggleDocument(value)} className="accent-teal-600" />
              {value}
            </label>
          ))}
        </div>
      </Field>
      <Field label={isRecovery ? "Claim summary" : "Negotiation summary"} className="mt-4">
        <Textarea value={matter.summary} onChange={(e) => set("summary", e.target.value)} placeholder={isRecovery ? "What is owed, why, and what evidence supports it?" : "What is this agreement negotiation about?"} />
      </Field>
      <Field label="Next action" className="mt-4">
        <Textarea value={matter.nextAction} onChange={(e) => set("nextAction", e.target.value)} placeholder="What must happen next?" className="min-h-20" />
      </Field>
      <Actions onCancel={onCancel} label={initial ? "Save changes" : "Create matter"} />
    </form>
  );
}

export function DocumentForm({
  matterId,
  initial,
  onSave,
  onCancel,
}: {
  matterId: string;
  initial?: ContractDocument;
  onSave: (value: ContractDocument) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<ContractDocument>(
    initial ?? {
      id: createId("doc"),
      matterId,
      documentName: "",
      documentType: "MSA",
      version: "v1",
      format: "Google Doc",
      link: "",
      status: "Working Draft",
      owner: "",
      dateAdded: today,
      notes: "",
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof ContractDocument>(key: K, next: ContractDocument[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    validateAndSave(documentSchema, value, setErrors, onSave);
  };
  return (
    <form onSubmit={submit}>
      <FormGrid>
        <Field label="Document label" required error={errors.documentName}><Input value={value.documentName} onChange={(e) => set("documentName", e.target.value)} /></Field>
        <Field label="Type"><Select value={value.documentType} onChange={(e) => set("documentType", e.target.value as ContractDocument["documentType"])}>{documentTypes.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Version" required error={errors.version}><Input value={value.version} onChange={(e) => set("version", e.target.value)} /></Field>
        <Field label="Format" required error={errors.format}><Input value={value.format} onChange={(e) => set("format", e.target.value)} placeholder="Google Doc, PDF, folder..." /></Field>
        <Field label="Status"><Select value={value.status} onChange={(e) => set("status", e.target.value as ContractDocument["status"])}>{documentStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Owner"><Input value={value.owner} onChange={(e) => set("owner", e.target.value)} /></Field>
        <Field label="Date added" required error={errors.dateAdded}><Input type="date" value={value.dateAdded} onChange={(e) => set("dateAdded", e.target.value)} /></Field>
        <Field label="Source link" error={errors.link}><Input value={value.link} onChange={(e) => set("link", e.target.value)} placeholder="https://..." /></Field>
      </FormGrid>
      <Field label="Notes" className="mt-4"><Textarea value={value.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
      <Actions onCancel={onCancel} />
    </form>
  );
}

export function NegotiationForm({
  matterId,
  initial,
  onSave,
  onCancel,
}: {
  matterId: string;
  initial?: NegotiationEntry;
  onSave: (value: NegotiationEntry) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<NegotiationEntry>(
    initial ?? {
      id: createId("neg"),
      matterId,
      date: today,
      issue: "",
      counterpartyAsk: "",
      systangoPosition: "",
      finalAgreedPosition: "",
      rationale: "",
      status: "Open",
      sourceLink: "",
      owner: "",
      riskLevel: "Medium",
      relatedClause: "",
      followUpDate: "",
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof NegotiationEntry>(key: K, next: NegotiationEntry[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); validateAndSave(negotiationSchema, value, setErrors, onSave); }}>
      <FormGrid>
        <Field label="Issue" required error={errors.issue} className="sm:col-span-2"><Input value={value.issue} onChange={(e) => set("issue", e.target.value)} /></Field>
        <Field label="Date" required error={errors.date}><Input type="date" value={value.date} onChange={(e) => set("date", e.target.value)} /></Field>
        <Field label="Follow-up date" error={errors.followUpDate}><Input type="date" value={value.followUpDate} onChange={(e) => set("followUpDate", e.target.value)} /></Field>
        <Field label="Status"><Select value={value.status} onChange={(e) => set("status", e.target.value as NegotiationEntry["status"])}>{negotiationStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Risk"><Select value={value.riskLevel} onChange={(e) => set("riskLevel", e.target.value as NegotiationEntry["riskLevel"])}>{riskLevels.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Owner"><Input value={value.owner} onChange={(e) => set("owner", e.target.value)} /></Field>
        <Field label="Related clause"><Input value={value.relatedClause} onChange={(e) => set("relatedClause", e.target.value)} /></Field>
      </FormGrid>
      <div className="mt-4 grid gap-4">
        <Field label="Counterparty ask"><Textarea value={value.counterpartyAsk} onChange={(e) => set("counterpartyAsk", e.target.value)} /></Field>
        <Field label="Systango position"><Textarea value={value.systangoPosition} onChange={(e) => set("systangoPosition", e.target.value)} /></Field>
        <Field label="Rationale"><Textarea value={value.rationale} onChange={(e) => set("rationale", e.target.value)} /></Field>
        <Field label="Final agreed position"><Textarea value={value.finalAgreedPosition} onChange={(e) => set("finalAgreedPosition", e.target.value)} /></Field>
        <Field label="Source link" error={errors.sourceLink}><Input value={value.sourceLink} onChange={(e) => set("sourceLink", e.target.value)} placeholder="https://..." /></Field>
      </div>
      <Actions onCancel={onCancel} />
    </form>
  );
}

export function ClausePositionForm({
  matterId,
  initial,
  onSave,
  onCancel,
}: {
  matterId: string;
  initial?: ClausePosition;
  onSave: (value: ClausePosition) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<ClausePosition>(
    initial ?? {
      id: createId("clause"),
      matterId,
      clauseName: "",
      counterpartyAsk: "",
      preferredPosition: "",
      fallbackPosition: "",
      finalPosition: "",
      rationale: "",
      riskLevel: "Medium",
      status: "Open",
      approvalRequired: false,
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof ClausePosition>(key: K, next: ClausePosition[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); validateAndSave(clausePositionSchema, value, setErrors, onSave); }}>
      <FormGrid>
        <Field label="Clause name" required error={errors.clauseName}><Input value={value.clauseName} onChange={(e) => set("clauseName", e.target.value)} /></Field>
        <Field label="Status"><Select value={value.status} onChange={(e) => set("status", e.target.value as ClausePosition["status"])}>{negotiationStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Risk"><Select value={value.riskLevel} onChange={(e) => set("riskLevel", e.target.value as ClausePosition["riskLevel"])}>{riskLevels.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <label className="flex items-end gap-2 pb-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={value.approvalRequired} onChange={(e) => set("approvalRequired", e.target.checked)} className="h-4 w-4 accent-teal-600" />
          Internal approval required
        </label>
      </FormGrid>
      <div className="mt-4 grid gap-4">
        <Field label="Counterparty ask"><Textarea value={value.counterpartyAsk} onChange={(e) => set("counterpartyAsk", e.target.value)} /></Field>
        <Field label="Preferred position"><Textarea value={value.preferredPosition} onChange={(e) => set("preferredPosition", e.target.value)} /></Field>
        <Field label="Fallback position"><Textarea value={value.fallbackPosition} onChange={(e) => set("fallbackPosition", e.target.value)} /></Field>
        <Field label="Final position"><Textarea value={value.finalPosition} onChange={(e) => set("finalPosition", e.target.value)} /></Field>
        <Field label="Rationale"><Textarea value={value.rationale} onChange={(e) => set("rationale", e.target.value)} /></Field>
      </div>
      <Actions onCancel={onCancel} />
    </form>
  );
}

export function RiskForm({
  matterId,
  initial,
  onSave,
  onCancel,
}: {
  matterId: string;
  initial?: Risk;
  onSave: (value: Risk) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<Risk>(
    initial ?? {
      id: createId("risk"),
      matterId,
      category: "Other",
      title: "",
      summary: "",
      clauseReference: "",
      commercialImpact: "",
      proposedFix: "",
      finalOutcome: "",
      approvalRequired: false,
      riskLevel: "Medium",
      status: "Open",
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof Risk>(key: K, next: Risk[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); validateAndSave(riskSchema, value, setErrors, onSave); }}>
      <FormGrid>
        <Field label="Risk title" required error={errors.title}><Input value={value.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Category"><Select value={value.category} onChange={(e) => set("category", e.target.value as Risk["category"])}>{riskCategories.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Risk level"><Select value={value.riskLevel} onChange={(e) => set("riskLevel", e.target.value as Risk["riskLevel"])}>{riskLevels.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Status"><Select value={value.status} onChange={(e) => set("status", e.target.value as Risk["status"])}>{["Open", "Mitigated", "Accepted", "Closed"].map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Clause reference"><Input value={value.clauseReference} onChange={(e) => set("clauseReference", e.target.value)} /></Field>
        <label className="flex items-end gap-2 pb-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={value.approvalRequired} onChange={(e) => set("approvalRequired", e.target.checked)} className="h-4 w-4 accent-teal-600" />
          Approval required
        </label>
      </FormGrid>
      <div className="mt-4 grid gap-4">
        <Field label="Summary" required error={errors.summary}><Textarea value={value.summary} onChange={(e) => set("summary", e.target.value)} /></Field>
        <Field label="Commercial impact"><Textarea value={value.commercialImpact} onChange={(e) => set("commercialImpact", e.target.value)} /></Field>
        <Field label="Proposed fix"><Textarea value={value.proposedFix} onChange={(e) => set("proposedFix", e.target.value)} /></Field>
        <Field label="Final outcome"><Textarea value={value.finalOutcome} onChange={(e) => set("finalOutcome", e.target.value)} /></Field>
      </div>
      <Actions onCancel={onCancel} />
    </form>
  );
}

export function ApprovalForm({
  matterId,
  initial,
  onSave,
  onCancel,
}: {
  matterId: string;
  initial?: Approval;
  onSave: (value: Approval) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<Approval>(
    initial ?? {
      id: createId("approval"),
      matterId,
      approvalItem: "",
      requestType: "Commercial Concession",
      decisionNeeded: "",
      requestedBy: "",
      approver: "",
      sentDate: today,
      dueDate: "",
      approvalDate: "",
      relatedClause: "",
      sourceLink: "",
      status: "Not Sent",
      conditions: "",
      notes: "",
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof Approval>(key: K, next: Approval[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); validateAndSave(approvalSchema, value, setErrors, onSave); }}>
      <FormGrid>
        <Field label="Decision title" required error={errors.approvalItem} className="sm:col-span-2"><Input value={value.approvalItem} onChange={(e) => set("approvalItem", e.target.value)} placeholder="e.g. Accept 150% liability cap" /></Field>
        <Field label="Request category"><Select value={value.requestType} onChange={(e) => set("requestType", e.target.value as Approval["requestType"])}>{approvalRequestTypes.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Requested by"><Input value={value.requestedBy} onChange={(e) => set("requestedBy", e.target.value)} /></Field>
        <Field label="Approver" required error={errors.approver}><Input value={value.approver} onChange={(e) => set("approver", e.target.value)} /></Field>
        <Field label="Status"><Select value={value.status} onChange={(e) => set("status", e.target.value as Approval["status"])}>{approvalStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Request date" error={errors.sentDate}><Input type="date" value={value.sentDate} onChange={(e) => set("sentDate", e.target.value)} /></Field>
        <Field label="Decision due" error={errors.dueDate}><Input type="date" value={value.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></Field>
        <Field label="Decision date" error={errors.approvalDate}><Input type="date" value={value.approvalDate} onChange={(e) => set("approvalDate", e.target.value)} /></Field>
        <Field label="Related clause / issue"><Input value={value.relatedClause} onChange={(e) => set("relatedClause", e.target.value)} /></Field>
        <Field label="Source link" error={errors.sourceLink} className="sm:col-span-2"><Input value={value.sourceLink} onChange={(e) => set("sourceLink", e.target.value)} placeholder="https://..." /></Field>
      </FormGrid>
      <Field label="Decision required" required error={errors.decisionNeeded} className="mt-4"><Textarea value={value.decisionNeeded} onChange={(e) => set("decisionNeeded", e.target.value)} placeholder="State exactly what the approver must decide." /></Field>
      <Field label="Context and recommendation" className="mt-4"><Textarea value={value.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Explain the risk, preferred answer, and commercial context." /></Field>
      <Field label="Decision conditions / outcome" className="mt-4"><Textarea value={value.conditions} onChange={(e) => set("conditions", e.target.value)} placeholder="Record conditions only once a decision is made." /></Field>
      <Actions onCancel={onCancel} label={initial ? "Save decision request" : "Create decision request"} />
    </form>
  );
}

export function TaskForm({
  matterId,
  documents,
  initial,
  onSave,
  onCancel,
}: {
  matterId: string;
  documents: ContractDocument[];
  initial?: Task;
  onSave: (value: Task) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<Task>(
    initial ?? {
      id: createId("task"),
      matterId,
      title: "",
      owner: "",
      dueDate: "",
      priority: "Medium",
      status: "To Do",
      linkedDocumentId: "",
      linkedClause: "",
      notes: "",
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof Task>(key: K, next: Task[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); validateAndSave(taskSchema, value, setErrors, onSave); }}>
      <FormGrid>
        <Field label="Task title" required error={errors.title} className="sm:col-span-2"><Input value={value.title} onChange={(e) => set("title", e.target.value)} /></Field>
        <Field label="Owner"><Input value={value.owner} onChange={(e) => set("owner", e.target.value)} /></Field>
        <Field label="Due date" error={errors.dueDate}><Input type="date" value={value.dueDate} onChange={(e) => set("dueDate", e.target.value)} /></Field>
        <Field label="Priority"><Select value={value.priority} onChange={(e) => set("priority", e.target.value as Task["priority"])}>{priorities.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Status"><Select value={value.status} onChange={(e) => set("status", e.target.value as Task["status"])}>{taskStatuses.map((item) => <option key={item}>{item}</option>)}</Select></Field>
        <Field label="Linked document"><Select value={value.linkedDocumentId} onChange={(e) => set("linkedDocumentId", e.target.value)}><option value="">None</option>{documents.map((doc) => <option value={doc.id} key={doc.id}>{doc.documentName} ({doc.version})</option>)}</Select></Field>
        <Field label="Linked clause"><Input value={value.linkedClause} onChange={(e) => set("linkedClause", e.target.value)} /></Field>
      </FormGrid>
      <Field label="Notes" className="mt-4"><Textarea value={value.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
      <Actions onCancel={onCancel} />
    </form>
  );
}

export function ClauseLibraryForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: ClauseLibraryEntry;
  onSave: (value: ClauseLibraryEntry) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState<ClauseLibraryEntry>(
    initial ?? {
      id: createId("library"),
      clauseName: "",
      preferredPosition: "",
      fallbackPosition: "",
      doNotAccept: "",
      category: "Other",
      notes: "",
      updatedAt: new Date().toISOString(),
    },
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const set = <K extends keyof ClauseLibraryEntry>(key: K, next: ClauseLibraryEntry[K]) => {
    setValue((current) => ({ ...current, [key]: next }));
    clearError(errors, key, setErrors);
  };
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      validateAndSave(
        clauseLibrarySchema,
        { ...value, updatedAt: new Date().toISOString() },
        setErrors,
        onSave,
      );
    }}>
      <FormGrid>
        <Field label="Clause name" required error={errors.clauseName}><Input value={value.clauseName} onChange={(e) => set("clauseName", e.target.value)} /></Field>
        <Field label="Category"><Select value={value.category} onChange={(e) => set("category", e.target.value as ClauseLibraryEntry["category"])}>{riskCategories.map((item) => <option key={item}>{item}</option>)}</Select></Field>
      </FormGrid>
      <div className="mt-4 grid gap-4">
        <Field label="Preferred position" required error={errors.preferredPosition}><Textarea value={value.preferredPosition} onChange={(e) => set("preferredPosition", e.target.value)} /></Field>
        <Field label="Fallback position"><Textarea value={value.fallbackPosition} onChange={(e) => set("fallbackPosition", e.target.value)} /></Field>
        <Field label="Do not accept"><Textarea value={value.doNotAccept} onChange={(e) => set("doNotAccept", e.target.value)} /></Field>
        <Field label="Notes"><Textarea value={value.notes} onChange={(e) => set("notes", e.target.value)} /></Field>
      </div>
      <Actions onCancel={onCancel} />
    </form>
  );
}
