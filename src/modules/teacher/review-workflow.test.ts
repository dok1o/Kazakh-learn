import { it, expect } from "vitest";
import { emptyDraft } from "./model";
import { addReviewEvent, reviewState, reviewMarkdown } from "./review-workflow";
it("requires submission of the same content, preserves snapshots and never publishes", () => {
  const d = emptyDraft();
  expect(() => addReviewEvent(d, [], "local-review", "Checked")).toThrow();
  expect(() => addReviewEvent(d, [], "submit", " ")).toThrow();
  const submitted = addReviewEvent(d, [], "submit", "Please review language");
  const changes = addReviewEvent(
    d,
    submitted,
    "request-changes",
    "Clarify the answer",
  );
  expect(reviewState(d, changes)).toBe("changes-requested");
  const approved = addReviewEvent(
    d,
    changes,
    "local-review",
    "Local review only",
  );
  expect(reviewState(d, approved)).toBe("locally-reviewed-not-published");
  const edited = { ...d, title: "Жаңа тақырып" };
  expect(reviewState(edited, approved)).toBe("changed-since-review");
  expect(() =>
    addReviewEvent(edited, approved, "local-review", "Reuse old approval"),
  ).toThrow();
  expect(approved[0].snapshot.title).toBe(d.title);
  expect(reviewMarkdown(d, approved)).toContain(
    "NOT a verified approval or publication",
  );
});
