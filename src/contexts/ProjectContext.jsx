import { createContext, useCallback, useContext, useState } from "react";

const ProjectContext = createContext(null);

const INITIAL_STATE = {
  searchQuery: "",
  projects: [],
  gapAnalysis: null,
  problemStatements: [],
  developerChallenges: [],
  detailedReport: null,
};

export function ProjectProvider({ children }) {
  const [analysis, setAnalysis] = useState(INITIAL_STATE);

  const setLatestAnalysis = useCallback((query, data) => {
    if (!data) return;
    setAnalysis({
      searchQuery: query || "",
      projects: data.projects || [],
      gapAnalysis: data.gap_analysis || null,
      problemStatements: data.problem_statements || [],
      developerChallenges: data.developer_challenges || [],
      detailedReport: data.detailed_report || null,
    });
  }, []);

  const clearAnalysis = useCallback(() => {
    setAnalysis(INITIAL_STATE);
  }, []);

  return (
    <ProjectContext.Provider
      value={{
        ...analysis,
        hasAnalysis: analysis.projects.length > 0,
        setLatestAnalysis,
        clearAnalysis,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectContext() {
  const ctx = useContext(ProjectContext);
  if (!ctx) {
    throw new Error("useProjectContext must be used inside ProjectProvider");
  }
  return ctx;
}
