import { z } from "zod";
import {
  approvalStatuses,
  approvalRequestTypes,
  documentStatuses,
  documentTypes,
  matterCategories,
  matterStages,
  matterStatuses,
  negotiationStatuses,
  priorities,
  riskCategories,
  riskLevels,
  taskStatuses,
  type AppData,
  type Matter,
} from "../types";

const id = z.string().trim().min(1, "A record ID is required.");
const text = z.string().trim();
const requiredText = (message: string) => z.string().trim().min(1, message);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
function isCalendarDate(value: string) {
  if (!datePattern.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

const optionalDate = z.string().refine(
  (value) => !value || isCalendarDate(value),
  { message: "Enter a valid date." },
);
const requiredDate = z.string().refine(
  isCalendarDate,
  { message: "Enter a valid date." },
);
const dateTime = z.string().refine(
  (value) => Boolean(value) && !Number.isNaN(Date.parse(value)),
  { message: "Enter a valid date and time." },
);
export const optionalUrl = z.string().trim().refine(
  (value) => {
    if (!value) return true;
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  },
  { message: "Enter a valid http(s) URL." },
);

export const matterSchema = z.object({
  id,
  matterCategory: z.enum(matterCategories),
  clientName: requiredText("Client name is required."),
  counterpartyEntity: text,
  systangoEntity: requiredText("Systango entity is required."),
  matterType: requiredText("Matter type is required."),
  documentTypes: z.array(z.enum(documentTypes)).min(1, "Select at least one document type."),
  stage: z.enum(matterStages),
  riskLevel: z.enum(riskLevels),
  commercialOwner: text,
  legalOwner: requiredText("Legal owner is required."),
  deliveryOwner: text,
  financeOwner: text,
  value: z.number().finite("Enter a valid contract value.").min(0, "Contract value cannot be negative."),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a three-letter currency code."),
  startDate: requiredDate,
  targetCloseDate: optionalDate,
  signedDate: optionalDate,
  status: z.enum(matterStatuses),
  summary: text,
  nextAction: text,
  updatedAt: dateTime,
});

export const documentSchema = z.object({
  id,
  matterId: id,
  documentName: requiredText("Document label is required."),
  documentType: z.enum(documentTypes),
  version: requiredText("Version is required."),
  format: requiredText("Format is required."),
  link: optionalUrl,
  status: z.enum(documentStatuses),
  owner: text,
  dateAdded: requiredDate,
  notes: text,
});

export const negotiationSchema = z.object({
  id,
  matterId: id,
  date: requiredDate,
  issue: requiredText("Issue is required."),
  counterpartyAsk: text,
  systangoPosition: text,
  finalAgreedPosition: text,
  rationale: text,
  status: z.enum(negotiationStatuses),
  sourceLink: optionalUrl,
  owner: text,
  riskLevel: z.enum(riskLevels),
  relatedClause: text,
  followUpDate: optionalDate,
});

export const clausePositionSchema = z.object({
  id,
  matterId: id,
  clauseName: requiredText("Clause name is required."),
  counterpartyAsk: text,
  preferredPosition: text,
  fallbackPosition: text,
  finalPosition: text,
  rationale: text,
  riskLevel: z.enum(riskLevels),
  status: z.enum(negotiationStatuses),
  approvalRequired: z.boolean(),
});

export const clauseLibrarySchema = z.object({
  id,
  clauseName: requiredText("Clause name is required."),
  preferredPosition: requiredText("Preferred position is required."),
  fallbackPosition: text,
  doNotAccept: text,
  category: z.enum(riskCategories),
  notes: text,
  updatedAt: dateTime,
});

export const riskSchema = z.object({
  id,
  matterId: id,
  category: z.enum(riskCategories),
  title: requiredText("Risk title is required."),
  summary: requiredText("Risk summary is required."),
  clauseReference: text,
  commercialImpact: text,
  proposedFix: text,
  finalOutcome: text,
  approvalRequired: z.boolean(),
  riskLevel: z.enum(riskLevels),
  status: z.enum(["Open", "Mitigated", "Accepted", "Closed"]),
});

export const approvalSchema = z.object({
  id,
  matterId: id,
  approvalItem: requiredText("Decision title is required."),
  requestType: z.enum(approvalRequestTypes),
  decisionNeeded: requiredText("Describe the decision required."),
  requestedBy: text,
  approver: requiredText("Approver is required."),
  sentDate: optionalDate,
  dueDate: optionalDate,
  approvalDate: optionalDate,
  relatedClause: text,
  sourceLink: optionalUrl,
  status: z.enum(approvalStatuses),
  conditions: text,
  notes: text,
});

export const taskSchema = z.object({
  id,
  matterId: id,
  title: requiredText("Task title is required."),
  owner: text,
  dueDate: optionalDate,
  priority: z.enum(priorities),
  status: z.enum(taskStatuses),
  linkedDocumentId: text,
  linkedClause: text,
  notes: text,
});

const baseAppDataSchema = z.object({
  version: z.literal(1),
  matters: z.array(matterSchema),
  documents: z.array(documentSchema),
  negotiationEntries: z.array(negotiationSchema),
  clausePositions: z.array(clausePositionSchema),
  clauseLibrary: z.array(clauseLibrarySchema),
  risks: z.array(riskSchema),
  approvals: z.array(approvalSchema),
  tasks: z.array(taskSchema),
});

export const appDataSchema = baseAppDataSchema.superRefine((data, context) => {
  const matterIds = new Set(data.matters.map((matter) => matter.id));
  const documentById = new Map(data.documents.map((document) => [document.id, document]));

  const collections = [
    ["matters", data.matters],
    ["documents", data.documents],
    ["negotiationEntries", data.negotiationEntries],
    ["clausePositions", data.clausePositions],
    ["clauseLibrary", data.clauseLibrary],
    ["risks", data.risks],
    ["approvals", data.approvals],
    ["tasks", data.tasks],
  ] as const;

  for (const [collection, records] of collections) {
    const seen = new Set<string>();
    records.forEach((record, index) => {
      if (seen.has(record.id)) {
        context.addIssue({
          code: "custom",
          path: [collection, index, "id"],
          message: `Duplicate ID "${record.id}".`,
        });
      }
      seen.add(record.id);
    });
  }

  const relatedCollections = [
    ["documents", data.documents],
    ["negotiationEntries", data.negotiationEntries],
    ["clausePositions", data.clausePositions],
    ["risks", data.risks],
    ["approvals", data.approvals],
    ["tasks", data.tasks],
  ] as const;

  for (const [collection, records] of relatedCollections) {
    records.forEach((record, index) => {
      if (!matterIds.has(record.matterId)) {
        context.addIssue({
          code: "custom",
          path: [collection, index, "matterId"],
          message: `Related matter "${record.matterId}" does not exist.`,
        });
      }
    });
  }

  data.tasks.forEach((task, index) => {
    if (!task.linkedDocumentId) return;
    const document = documentById.get(task.linkedDocumentId);
    if (!document || document.matterId !== task.matterId) {
      context.addIssue({
        code: "custom",
        path: ["tasks", index, "linkedDocumentId"],
        message: "Linked document does not exist in the same matter.",
      });
    }
  });
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return errors;
}

export function firstValidationMessage(error: unknown): string {
  if (error instanceof z.ZodError) return error.issues[0]?.message ?? "The data is invalid.";
  return error instanceof Error ? error.message : "The data is invalid.";
}

export function validateMatter(matter: Matter) {
  return matterSchema.safeParse(matter);
}

export function validateImport(value: unknown): AppData {
  if (!value || typeof value !== "object") return appDataSchema.parse(value);

  const raw = value as Record<string, unknown>;
  const matters = Array.isArray(raw.matters)
    ? raw.matters.map((item) => {
        if (!item || typeof item !== "object") return item;
        const matter = item as Record<string, unknown>;
        const matterType = String(matter.matterType ?? "");
        return {
          ...matter,
          matterCategory:
            matter.matterCategory
            ?? (/recovery|royalt|debt|claim/i.test(matterType) ? "Debt Recovery" : "Agreement Negotiation"),
        };
      })
    : raw.matters;

  const approvals = Array.isArray(raw.approvals)
    ? raw.approvals.map((item) => {
        if (!item || typeof item !== "object") return item;
        const approval = item as Record<string, unknown>;
        return {
          ...approval,
          requestType: approval.requestType ?? "Other",
          decisionNeeded: approval.decisionNeeded ?? approval.approvalItem ?? "",
          requestedBy: approval.requestedBy ?? "",
          dueDate: approval.dueDate ?? "",
          relatedClause: approval.relatedClause ?? "",
        };
      })
    : raw.approvals;

  return appDataSchema.parse({ ...raw, matters, approvals });
}
