/**
 * Deterministic client-side gap classification engine mirroring the backend
 * `computeGapMatrix` logic for capability coverage and systemic gaps.
 */
export function computeGapMatrix(themeOptions = [], projectsData = []) {
  const matrix = [];
  const systemicGaps = [];

  for (const option of themeOptions) {
    let checkedCount = 0;
    let uncheckedCount = 0;
    let notStatedCount = 0;
    const projectBreakdown = {};

    for (const project of projectsData) {
      const options = Array.isArray(project?.options) ? project.options : [];
      const match = options.find((o) => o.option_id === option.id);
      const status = match?.status ?? "not_stated";
      const evidence =
        match?.evidence_quote && match.evidence_quote.trim().length > 0
          ? match.evidence_quote
          : "No explicit documentation available.";

      if (status === "checked") {
        checkedCount++;
      } else if (status === "unchecked") {
        uncheckedCount++;
      } else {
        notStatedCount++;
      }

      projectBreakdown[project.id] = { status, evidence };
    }

    const isSystemicGap = checkedCount === 0 && uncheckedCount > 0;
    if (isSystemicGap) {
      systemicGaps.push(option.option_name);
    }

    matrix.push({
      option_id: option.id,
      option_name: option.option_name,
      checkedCount,
      uncheckedCount,
      notStatedCount,
      isSystemicGap,
      projectBreakdown,
    });
  }

  return {
    matrix,
    systemicGaps,
    totalEvaluatedOptions: themeOptions.length,
  };
}
