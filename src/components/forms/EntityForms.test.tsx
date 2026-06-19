import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApprovalForm, DocumentForm, MatterForm } from "./EntityForms";

describe("entity form validation", () => {
  it("shows matter validation errors instead of silently ignoring submission", () => {
    const onSave = vi.fn();
    render(<MatterForm onSave={onSave} onCancel={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "Create matter" }));

    expect(screen.getByText("Client name is required.")).toBeInTheDocument();
    expect(screen.getByText("Legal owner is required.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("rejects malformed document links without closing the form", () => {
    const onSave = vi.fn();
    render(<DocumentForm matterId="matter_test" onSave={onSave} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Document label *"), { target: { value: "Test MSA" } });
    fireEvent.change(screen.getByLabelText("Source link"), { target: { value: "not-a-url" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByText("Enter a valid http(s) URL.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("validates approval links and required approvers consistently", () => {
    const onSave = vi.fn();
    render(<ApprovalForm matterId="matter_test" onSave={onSave} onCancel={vi.fn()} />);

    fireEvent.change(screen.getByLabelText("Decision title *"), { target: { value: "Liability cap" } });
    fireEvent.change(screen.getByLabelText("Decision required *"), { target: { value: "Approve the fallback cap." } });
    fireEvent.change(screen.getByLabelText("Source link"), { target: { value: "file:///private/approval" } });
    fireEvent.click(screen.getByRole("button", { name: "Create decision request" }));

    expect(screen.getByText("Approver is required.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid http(s) URL.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});
