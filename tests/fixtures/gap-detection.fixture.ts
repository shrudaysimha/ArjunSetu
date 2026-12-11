/**
 * CLEARLY IDENTIFIED TEST FIXTURE (Member 4)
 * -----------------------------------------
 * Member 3's actual innovation gap detection module has not been pushed to
 * the shared repository yet. This fixture defines the expected contract so
 * Vitest tests can be written and verified now, and then pointed directly
 * to Member 3's real function once integrated.
 */

export type FeatureStatus = 'Present' | 'Missing' | 'Not stated';

export interface ChecklistItemResult {
  feature: string;
  status: FeatureStatus;
  source_link?: string;
}

export interface ProjectInput {
  id: string;
  name: string;
  github_url: string;
  checklist: ChecklistItemResult[];
}

export interface GapDetectionResult {
  valid: boolean;
  errors: string[];
  presentFeatures: string[];
  missingFeatures: string[];
  unknownFeatures: string[];
  hasValidSourceLinks: boolean;
}

const VALID_GITHUB_URL_REGEX = /^https:\/\/github\.com\/[^/\s]+\/[^/\s]+/;

export function evaluateProjectGapsFixture(
  project: ProjectInput | null | undefined
): GapDetectionResult {
  if (!project || typeof project !== 'object') {
    return {
      valid: false,
      errors: ['Project data is empty or invalid.'],
      presentFeatures: [],
      missingFeatures: [],
      unknownFeatures: [],
      hasValidSourceLinks: false,
    };
  }

  if (!project.name || !Array.isArray(project.checklist) || project.checklist.length === 0) {
    return {
      valid: false,
      errors: ['Project name or checklist is missing/empty.'],
      presentFeatures: [],
      missingFeatures: [],
      unknownFeatures: [],
      hasValidSourceLinks: false,
    };
  }

  const errors: string[] = [];
  const seen = new Set<string>();
  const presentFeatures: string[] = [];
  const missingFeatures: string[] = [];
  const unknownFeatures: string[] = [];

  let hasValidSourceLinks = VALID_GITHUB_URL_REGEX.test(project.github_url || '');
  if (!hasValidSourceLinks) {
    errors.push('Invalid or missing project GitHub source link.');
  }

  for (const item of project.checklist) {
    const normalized = item.feature.trim().toLowerCase();
    if (seen.has(normalized)) {
      errors.push(`Duplicate feature detected: ${item.feature}`);
      continue;
    }
    seen.add(normalized);

    if (item.status === 'Present') {
      presentFeatures.push(item.feature);
    } else if (item.status === 'Missing') {
      missingFeatures.push(item.feature);
    } else if (item.status === 'Not stated') {
      unknownFeatures.push(item.feature);
    } else {
      errors.push(`Invalid status "${String(item.status)}" for feature ${item.feature}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    presentFeatures,
    missingFeatures,
    unknownFeatures,
    hasValidSourceLinks,
  };
}
