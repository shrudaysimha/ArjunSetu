import { describe, expect, it } from "vitest";
import { computeGapMatrix } from "../src/utils/gapEngine.js";

describe("src/utils/gapEngine.js computeGapMatrix", () => {
  it("flags systemic theme gaps when checkedCount is 0 and uncheckedCount > 0", () => {
    const options = [{ id: "opt-voice", option_name: "Voice Call Reminders" }];
    const projects = [
      {
        id: "p1",
        options: [
          {
            option_id: "opt-voice",
            status: "unchecked",
            evidence_quote: "Voice calls are on the roadmap.",
          },
        ],
      },
      {
        id: "p2",
        options: [{ option_id: "opt-voice", status: "not_stated", evidence_quote: null }],
      },
    ];

    const result = computeGapMatrix(options, projects);

    expect(result.systemicGaps).toEqual(["Voice Call Reminders"]);
    expect(result.matrix[0]).toMatchObject({
      checkedCount: 0,
      uncheckedCount: 1,
      notStatedCount: 1,
      isSystemicGap: true,
    });
  });

  it("treats not_stated entries as unknown without triggering systemic gaps", () => {
    const options = [{ id: "opt-ocr", option_name: "Prescription OCR" }];
    const projects = [
      { id: "p1", options: [{ option_id: "opt-ocr", status: "not_stated" }] },
      { id: "p2", options: [] },
    ];

    const result = computeGapMatrix(options, projects);

    expect(result.systemicGaps).toEqual([]);
    expect(result.matrix[0]).toMatchObject({
      checkedCount: 0,
      uncheckedCount: 0,
      notStatedCount: 2,
      isSystemicGap: false,
    });
    expect(result.matrix[0].projectBreakdown.p1.evidence).toBe(
      "No explicit documentation available."
    );
  });

  it("clears systemic gap when at least one project has checked status", () => {
    const options = [{ id: "opt-push", option_name: "Push Notifications" }];
    const projects = [
      {
        id: "p1",
        options: [
          {
            option_id: "opt-push",
            status: "checked",
            evidence_quote: "Uses Firebase Cloud Messaging.",
          },
        ],
      },
      {
        id: "p2",
        options: [{ option_id: "opt-push", status: "unchecked", evidence_quote: "No push support." }],
      },
    ];

    const result = computeGapMatrix(options, projects);

    expect(result.systemicGaps).toEqual([]);
    expect(result.matrix[0]).toMatchObject({
      checkedCount: 1,
      uncheckedCount: 1,
      notStatedCount: 0,
      isSystemicGap: false,
    });
  });
});
