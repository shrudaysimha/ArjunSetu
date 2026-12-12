export interface ThemeOptionRecord {
  id: string;
  option_name: string;
  description?: string | null;
}

export interface ProjectOptionEntry {
  option_id: string;
  status: "checked" | "unchecked" | "not_stated";
  evidence_quote?: string | null;
}

export interface ProjectWithOptions {
  id: string;
  options: ProjectOptionEntry[];
}

export interface ProjectOptionBreakdown {
  status: "checked" | "unchecked" | "not_stated";
  evidence: string;
}

export interface GapMatrixRow {
  option_id: string;
  option_name: string;
  checkedCount: number;
  uncheckedCount: number;
  notStatedCount: number;
  isSystemicGap: boolean;
  projectBreakdown: Record<string, ProjectOptionBreakdown>;
}

export interface GapAnalysisResult {
  matrix: GapMatrixRow[];
  systemicGaps: string[];
  totalEvaluatedOptions: number;
}

export function computeGapMatrix(
  themeOptions: ThemeOptionRecord[],
  projectsData: ProjectWithOptions[],
): GapAnalysisResult {
  const matrix: GapMatrixRow[] = [];
  const systemicGaps: string[] = [];

  for (const option of themeOptions) {
    let checkedCount = 0;
    let uncheckedCount = 0;
    let notStatedCount = 0;
    const projectBreakdown: Record<string, ProjectOptionBreakdown> = {};

    for (const project of projectsData) {
      const match = project.options.find((o) => o.option_id === option.id);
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
