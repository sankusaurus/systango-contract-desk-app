import { describe, expect, it, vi } from "vitest";
import { downloadJson, formatCurrency, isOverdue, safeUrl } from "./utils";

describe("display utilities", () => {
  it("does not mark a task overdue until its due day has ended", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-18T12:00:00"));
    expect(isOverdue("2026-06-18")).toBe(false);
    expect(isOverdue("2026-06-17")).toBe(true);
    vi.useRealTimers();
  });

  it("formats safely even if legacy data contains an invalid currency", () => {
    expect(() => formatCurrency(1000, "INVALID")).not.toThrow();
    expect(formatCurrency(1000, "INVALID")).toContain("INVALID");
  });

  it("allows only http and https links", () => {
    expect(safeUrl("https://example.com")).toBe("https://example.com/");
    expect(safeUrl("javascript:alert(1)")).toBe("");
    expect(safeUrl("not a url")).toBe("");
  });

  it("creates and cleans up a JSON download", () => {
    vi.useFakeTimers();
    const createObjectURL = vi.fn(() => "blob:test");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);

    downloadJson("workspace.json", { version: 1 });

    expect(createObjectURL).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector('a[download="workspace.json"]')).not.toBeInTheDocument();
    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:test");

    click.mockRestore();
    vi.useRealTimers();
  });
});
