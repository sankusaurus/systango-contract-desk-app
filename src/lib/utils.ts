import { clsx, type ClassValue } from "clsx";
import { endOfDay, format, formatDistanceToNow, isBefore, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";
import type { RiskLevel } from "../types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

export function formatDate(value: string, fallback = "Not set") {
  if (!value) return fallback;
  try {
    return format(parseISO(value), "dd MMM yyyy");
  } catch {
    return fallback;
  }
}

export function relativeDate(value: string) {
  if (!value) return "No activity";
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: true });
  } catch {
    return "Unknown";
  }
}

export function formatCurrency(value: number, currency: string) {
  const safeValue = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency || "GBP",
      maximumFractionDigits: 0,
    }).format(safeValue);
  } catch {
    return `${currency || "GBP"} ${safeValue.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  }
}

export function isOverdue(date: string) {
  if (!date) return false;
  try {
    return isBefore(endOfDay(parseISO(date)), new Date());
  } catch {
    return false;
  }
}

export function riskWeight(level: RiskLevel) {
  return { Low: 1, Medium: 2, High: 3, Critical: 4 }[level];
}

export function safeUrl(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "";
  } catch {
    return "";
  }
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
