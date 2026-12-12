import { describe, expect, it } from "vitest";
import { computeGapMatrix } from "../supabase/functions/_shared/gap-analysis.ts";

describe("computeGapMatrix", () => {
  it("marks isSystemicGap true when checkedCount === 0 and uncheckedCount > 0", () => {
    const themeOptions = [
      { id: "opt-1", option_name: "Offline reminders" },
    ];
    const projectsData = [
      {
        id: "proj-1",
        options: [
          {
            option_id: "opt-1",
            status: "unchecked" as const,
            evidence_quote: "Requires active internet connection.",
          },
        ],
      },
      {
        id: "proj-2",
        options: [
          {
            option_id: "opt-1",
            status: "not_stated" as const,
            evidence_quote: null,
          },
        ],
      },
    ];

    const result = computeGapMatrix(themeOptions, projectsData);

    expect(result.totalEvaluatedOptions).toBe(1);
    expect(result.systemicGaps).toEqual(["Offline reminders"]);
    expect(result.matrix[0]).toMatchObject({
      option_id: "opt-1",
      option_name: "Offline reminders",
      checkedCount: 0,
      uncheckedCount: 1,
      notStatedCount: 1,
      isSystemicGap: true,
    });
  });

  it("counts not_stated options as unknown and does NOT trigger isSystemicGap on their own", () => {
    const themeOptions = [
      { id: "opt-2", option_name: "Prescription OCR" },
    ];
    const projectsData = [
      {
        id: "proj-1",
        options: [
          {
            option_id: "opt-2",
            status: "not_stated" as const,
            evidence_quote: null,
          },
        ],
      },
      {
        id: "proj-2",
        options: [],
      },
    ];

    const result = computeGapMatrix(themeOptions, projectsData);

    expect(result.systemicGaps).toEqual([]);
    expect(result.matrix[0]).toMatchObject({
      checkedCount: 0,
      uncheckedCount: 0,
      notStatedCount: 2,
      isSystemicGap: false,
    });
  });

  it("uses fallback text when evidence_quote is missing", () => {
    const themeOptions = [
      { id: "opt-3", option_name: "Voice calls" },
    ];
    const projectsData = [
      {
        id: "proj-1",
        options: [
          {
            option_id: "opt-3",
            status: "checked" as const,
            evidence_quote: null,
          },
        ],
      },
      {
        id: "proj-2",
        options: [
          {
            option_id: "opt-3",
            status: "not_stated" as const,
          },
        ],
      },
    ];

    const result = computeGapMatrix(themeOptions, projectsData);

    expect(result.matrix[0].projectBreakdown["proj-1"]).toEqual({
      status: "checked",
      evidence: "No explicit documentation available.",
    });
    expect(result.matrix[0].projectBreakdown["proj-2"]).toEqual({
      status: "not_stated",
      evidence: "No explicit documentation available.",
    });
  });
});
