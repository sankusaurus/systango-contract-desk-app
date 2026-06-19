export const matterCategories = ["Agreement Negotiation", "Debt Recovery"] as const;

export const agreementStages = [
  "Intake",
  "First Draft",
  "Internal Review",
  "Sent to Counterparty",
  "Counterparty Redline Received",
  "Negotiation Active",
  "Leadership Approval",
  "Execution Copy Sent",
  "Signed",
  "Archived",
  "On Hold",
] as const;

export const debtRecoveryStages = [
  "Claim Review",
  "Demand Drafting",
  "Demand Sent",
  "Payment Plan Negotiation",
  "Pre-action Review",
  "Recovery Closed",
  "Archived",
  "On Hold",
] as const;

export const matterStages = [...agreementStages, ...debtRecoveryStages] as const;

export const riskLevels = ["Low", "Medium", "High", "Critical"] as const;
export const documentTypes = [
  "MSA",
  "SOW",
  "NDA",
  "DPA",
  "Addendum",
  "Order Form",
  "Lease",
  "Policy",
  "Insurance",
  "Recovery Agreement",
  "Other",
] as const;
export const documentStatuses = [
  "Working Draft",
  "Counterparty Redline",
  "Internal Review",
  "Clean Copy",
  "Execution Copy",
  "Signed",
  "Archived",
] as const;
export const negotiationStatuses = [
  "Open",
  "Pending Internal Approval",
  "Pending Counterparty",
  "Accepted",
  "Rejected",
  "Closed",
  "Escalated",
] as const;
export const riskCategories = [
  "Payment",
  "IP",
  "Liability",
  "Data Protection",
  "Confidentiality",
  "Acceptance",
  "Termination",
  "Handover",
  "Jurisdiction",
  "Insurance",
  "Delivery Dependency",
  "Operational Misuse",
  "Other",
] as const;
export const approvalStatuses = [
  "Draft",
  "Pending",
  "Not Sent",
  "Sent",
  "Approved",
  "Approved with Conditions",
  "Rejected",
  "Withdrawn",
  "Superseded",
] as const;
export const approvalRequestTypes = [
  "Commercial Concession",
  "Legal Risk Acceptance",
  "Pricing / Payment",
  "Delivery Commitment",
  "Debt Recovery Action",
  "Other",
] as const;
export const taskStatuses = ["To Do", "In Progress", "Waiting", "Done"] as const;
export const priorities = ["Low", "Medium", "High", "Urgent"] as const;
export const matterStatuses = ["Active", "Closed", "On Hold", "Archived"] as const;

export type MatterStage = (typeof matterStages)[number];
export type MatterCategory = (typeof matterCategories)[number];
export type RiskLevel = (typeof riskLevels)[number];
export type DocumentType = (typeof documentTypes)[number];
export type DocumentStatus = (typeof documentStatuses)[number];
export type NegotiationStatus = (typeof negotiationStatuses)[number];
export type RiskCategory = (typeof riskCategories)[number];
export type ApprovalStatus = (typeof approvalStatuses)[number];
export type ApprovalRequestType = (typeof approvalRequestTypes)[number];
export type TaskStatus = (typeof taskStatuses)[number];
export type Priority = (typeof priorities)[number];
export type MatterStatus = (typeof matterStatuses)[number];

export interface Matter {
  id: string;
  matterCategory: MatterCategory;
  clientName: string;
  counterpartyEntity: string;
  systangoEntity: string;
  matterType: string;
  documentTypes: DocumentType[];
  stage: MatterStage;
  riskLevel: RiskLevel;
  commercialOwner: string;
  legalOwner: string;
  deliveryOwner: string;
  financeOwner: string;
  value: number;
  currency: string;
  startDate: string;
  targetCloseDate: string;
  signedDate: string;
  status: MatterStatus;
  summary: string;
  nextAction: string;
  updatedAt: string;
}

export interface ContractDocument {
  id: string;
  matterId: string;
  documentName: string;
  documentType: DocumentType;
  version: string;
  format: string;
  link: string;
  status: DocumentStatus;
  owner: string;
  dateAdded: string;
  notes: string;
}

export interface NegotiationEntry {
  id: string;
  matterId: string;
  date: string;
  issue: string;
  counterpartyAsk: string;
  systangoPosition: string;
  finalAgreedPosition: string;
  rationale: string;
  status: NegotiationStatus;
  sourceLink: string;
  owner: string;
  riskLevel: RiskLevel;
  relatedClause: string;
  followUpDate: string;
}

export interface ClausePosition {
  id: string;
  matterId: string;
  clauseName: string;
  counterpartyAsk: string;
  preferredPosition: string;
  fallbackPosition: string;
  finalPosition: string;
  rationale: string;
  riskLevel: RiskLevel;
  status: NegotiationStatus;
  approvalRequired: boolean;
}

export interface ClauseLibraryEntry {
  id: string;
  clauseName: string;
  preferredPosition: string;
  fallbackPosition: string;
  doNotAccept: string;
  category: RiskCategory;
  notes: string;
  updatedAt: string;
}

export interface Risk {
  id: string;
  matterId: string;
  category: RiskCategory;
  title: string;
  summary: string;
  clauseReference: string;
  commercialImpact: string;
  proposedFix: string;
  finalOutcome: string;
  approvalRequired: boolean;
  riskLevel: RiskLevel;
  status: "Open" | "Mitigated" | "Accepted" | "Closed";
}

export interface Approval {
  id: string;
  matterId: string;
  approvalItem: string;
  requestType: ApprovalRequestType;
  decisionNeeded: string;
  requestedBy: string;
  approver: string;
  sentDate: string;
  dueDate: string;
  approvalDate: string;
  relatedClause: string;
  sourceLink: string;
  status: ApprovalStatus;
  conditions: string;
  notes: string;
}

export interface Task {
  id: string;
  matterId: string;
  title: string;
  owner: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  linkedDocumentId: string;
  linkedClause: string;
  notes: string;
}

export interface CollectionEntityMap {
  matters: Matter;
  documents: ContractDocument;
  negotiationEntries: NegotiationEntry;
  clausePositions: ClausePosition;
  clauseLibrary: ClauseLibraryEntry;
  risks: Risk;
  approvals: Approval;
  tasks: Task;
}

export type CollectionKey = keyof CollectionEntityMap;
export type EntityFor<K extends CollectionKey> = CollectionEntityMap[K];
export type AppData = { version: 1 } & {
  [K in CollectionKey]: CollectionEntityMap[K][];
};
