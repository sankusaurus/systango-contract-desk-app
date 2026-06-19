import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AppStoreProvider } from "../store/AppStore";
import { testData } from "../test/fixtures";
import { SettingsPage } from "./SettingsPage";

function fileWithText(text: string) {
  const file = new File([text], "workspace.json", { type: "application/json" });
  Object.defineProperty(file, "text", { value: () => Promise.resolve(text) });
  return file;
}

describe("settings import flow", () => {
  beforeEach(() => localStorage.clear());

  it("shows a controlled error for malformed JSON", async () => {
    const { container } = render(
      <AppStoreProvider>
        <SettingsPage />
      </AppStoreProvider>,
    );
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    fireEvent.change(input!, { target: { files: [fileWithText("{broken")] } });

    expect(await screen.findByText(/Import failed:/)).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not offer overwrite confirmation for structurally invalid JSON", async () => {
    const { container } = render(
      <AppStoreProvider>
        <SettingsPage />
      </AppStoreProvider>,
    );
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');

    fireEvent.change(input!, {
      target: { files: [fileWithText(JSON.stringify({ version: 1, matters: [] }))] },
    });

    expect(await screen.findByText(/Import failed:/)).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Overwrite current workspace?" })).not.toBeInTheDocument();
  });

  it("offers confirmation before importing a valid workspace", async () => {
    const { container } = render(
      <AppStoreProvider>
        <SettingsPage />
      </AppStoreProvider>,
    );
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');

    fireEvent.change(input!, {
      target: { files: [fileWithText(JSON.stringify(testData))] },
    });

    expect(await screen.findByRole("dialog", { name: "Overwrite current workspace?" })).toBeInTheDocument();
    expect(screen.getByText(/contains 2 matters/i)).toBeInTheDocument();
  });
});
