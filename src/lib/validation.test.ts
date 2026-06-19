import { describe, expect, it } from "vitest";
import { testData } from "../test/fixtures";
import { approvalSchema, validateImport, validateMatter } from "./validation";

describe("data validation", () => {
  it("accepts a valid workspace dataset", () => {
    expect(validateImport(testData)).toEqual(testData);
  });

  it("rejects a matter without a client name", () => {
    const result = validateMatter({ ...testData.matters[0], clientName: "" });
    expect(result.success).toBe(false);
  });

  it("rejects malformed document URLs during import", () => {
    const invalid = {
      ...testData,
      documents: [{ ...testData.documents[0], link: "not-a-url" }, ...testData.documents.slice(1)],
    };
    expect(() => validateImport(invalid)).toThrow();
  });

  it("rejects malformed approval source URLs", () => {
    const result = approvalSchema.safeParse({
      ...testData.approvals[0],
      sourceLink: "javascript:alert(1)",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid currency codes that could crash formatting", () => {
    const invalid = {
      ...testData,
      matters: [{ ...testData.matters[0], currency: "POUNDS" }, ...testData.matters.slice(1)],
    };
    expect(() => validateImport(invalid)).toThrow();
  });

  it("rejects orphaned related records", () => {
    const invalid = {
      ...testData,
      tasks: [{ ...testData.tasks[0], matterId: "missing-matter" }, ...testData.tasks.slice(1)],
    };
    expect(() => validateImport(invalid)).toThrow(/does not exist/);
  });

  it("rejects linked documents from a different matter", () => {
    const invalid = {
      ...testData,
      tasks: [{
        ...testData.tasks[0],
        linkedDocumentId: testData.documents.find((document) => document.matterId !== testData.tasks[0].matterId)!.id,
      }, ...testData.tasks.slice(1)],
    };
    expect(() => validateImport(invalid)).toThrow(/same matter/);
  });

  it("rejects duplicate IDs within a collection", () => {
    const invalid = {
      ...testData,
      matters: [...testData.matters, { ...testData.matters[0] }],
    };
    expect(() => validateImport(invalid)).toThrow(/Duplicate ID/);
  });

  it("rejects impossible calendar dates", () => {
    const invalid = {
      ...testData,
      matters: [{ ...testData.matters[0], targetCloseDate: "2026-02-31" }, ...testData.matters.slice(1)],
    };
    expect(() => validateImport(invalid)).toThrow(/valid date/);
  });

  it("normalizes legacy matter and approval records", () => {
    const legacy = JSON.parse(JSON.stringify(testData));
    delete legacy.matters[0].matterCategory;
    delete legacy.approvals[0].requestType;
    delete legacy.approvals[0].decisionNeeded;
    delete legacy.approvals[0].requestedBy;
    delete legacy.approvals[0].dueDate;
    delete legacy.approvals[0].relatedClause;

    const result = validateImport(legacy);
    expect(result.matters[0].matterCategory).toBe("Agreement Negotiation");
    expect(result.approvals[0].decisionNeeded).toBe(result.approvals[0].approvalItem);
  });
});
