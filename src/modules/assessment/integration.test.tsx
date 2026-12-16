// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { StoreProvider, useStore, DEFAULT_STATE } from "@/lib/store";
import LessonPlayer from "@/components/LessonPlayer";
import { assessmentEvents } from "./events";
import type { Exercise } from "@/data/curriculum";
import type { LessonResult } from "@/components/LessonPlayer";
function Probe() {
  const { state, ready, recordEvent } = useStore();
  return (
    <>
      <output data-testid="state">
        {ready ? JSON.stringify(state) : "loading"}
      </output>
      <button
        onClick={() => {
          const event = assessmentEvents(
            "s",
            "e",
            "mc",
            ["salem"],
            false,
            new Set(),
          )[0];
          recordEvent(event);
          recordEvent(event);
        }}
      >
        Answer twice
      </button>
    </>
  );
}
function readState() {
  return JSON.parse(screen.getByTestId("state").textContent!);
}
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);
describe("real store integration", () => {
  it("auto-add off preserves error tracking and SRS, duplicates do not inflate it", async () => {
    localStorage.setItem(
      "til-state-v2",
      JSON.stringify({ ...DEFAULT_STATE, autoAddWords: false }),
    );
    render(
      <StoreProvider>
        <Probe />
      </StoreProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("state").textContent).not.toBe("loading"),
    );
    fireEvent.click(screen.getByText("Answer twice"));
    await waitFor(() => expect(readState().events.length).toBe(1));
    expect(readState().notebook).toEqual({});
    expect(readState().vocab.salem.wrong).toBe(1);
    expect(readState().vocab.salem.box).toBe(0);
  });
  it("migrates without overwriting v1 backup", async () => {
    const raw = JSON.stringify({
      ...DEFAULT_STATE,
      version: 1,
      name: "Existing learner",
    });
    localStorage.setItem("til-state-v1", raw);
    render(
      <StoreProvider>
        <Probe />
      </StoreProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("state").textContent).not.toBe("loading"),
    );
    expect(readState().name).toBe("Existing learner");
    expect(localStorage.getItem("til-state-v1")).toBe(raw);
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem("til-state-v2")!).version).toBe(2),
    );
  });
});
const exposure: Exercise = {
  id: "teach",
  type: "teach",
  vocab: ["salem"],
  explainEn: "Hello",
  explainRu: "Привет",
};
const question: Exercise = {
  id: "q",
  type: "mc",
  vocab: ["salem"],
  kz: "Сәлем",
  options: ["salem", "raqmet"],
  answerId: "salem",
  explainEn: "A greeting.",
  explainRu: "Приветствие.",
};
describe("lesson engine integration", () => {
  it("preview completes but never records learning events", async () => {
    let result: LessonResult | undefined;
    render(
      <StoreProvider>
        <LessonPlayer
          preview
          exercises={[exposure]}
          title="preview"
          onExit={() => {}}
          onFinish={(r) => {
            result = r;
            return <p>Finished</p>;
          }}
        />
        <Probe />
      </StoreProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("state").textContent).not.toBe("loading"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Got it" }));
    await waitFor(() => expect(screen.getByText("Finished")).toBeTruthy());
    expect(result?.accuracy).toBeNull();
    expect(result?.total).toBe(0);
    expect(readState().events).toEqual([]);
    expect(readState().vocab).toEqual({});
  });
  it("uses the same events for lesson summary and global first-attempt data", async () => {
    let result: LessonResult | undefined;
    render(
      <StoreProvider>
        <LessonPlayer
          exercises={[question]}
          title="graded"
          onExit={() => {}}
          onFinish={(r) => {
            result = r;
            return <p>Finished</p>;
          }}
        />
        <Probe />
      </StoreProvider>,
    );
    await waitFor(() =>
      expect(screen.getByTestId("state").textContent).not.toBe("loading"),
    );
    const option = screen
      .getAllByRole("radio")
      .find((b) => b.textContent?.includes("Thank"));
    expect(option).toBeTruthy();
    fireEvent.click(option!);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getByText("Finished")).toBeTruthy());
    expect(result?.accuracy).toBe(0);
    expect(result?.total).toBe(1);
    expect(readState().events[0].outcome).toBe("incorrect");
  });
});

it("a corrupt persisted state is not overwritten by hydration or subsequent edits", async () => {
  localStorage.setItem("til-state-v2", "{broken-synthetic-json");
  function StorageProbe() {
    const { ready, storageError, patch } = useStore();
    return (
      <>
        <output>{ready && storageError ? "read-protected" : "loading"}</output>
        <button onClick={() => patch({ name: "Synthetic edit" })}>
          Edit protected state
        </button>
      </>
    );
  }
  render(
    <StoreProvider>
      <StorageProbe />
    </StoreProvider>,
  );
  await waitFor(() => expect(screen.getByText("read-protected")).toBeTruthy());
  fireEvent.click(screen.getByText("Edit protected state"));
  expect(localStorage.getItem("til-state-v2")).toBe("{broken-synthetic-json");
});
