import { describe, it, expect } from 'vitest';
import {
  evaluateProjectGapsFixture,
  type ProjectInput,
} from '../fixtures/gap-detection.fixture';

/**
 * NOTE: Currently imports from `gap-detection.fixture.ts` because Member 3's
 * real gap detection module is not in the repository yet. Once Member 3
 * pushes their implementation, replace this import with Member 3's module.
 */
describe('Innovation Gap Detection (Member 4 Unit Tests)', () => {
  it('1. All checklist features are present', () => {
    const project: ProjectInput = {
      id: 'p1',
      name: 'Complete App',
      github_url: 'https://github.com/example/complete-app',
      checklist: [
        { feature: 'Authentication', status: 'Present' },
        { feature: 'Database Persistence', status: 'Present' },
      ],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(true);
    expect(result.presentFeatures).toEqual(['Authentication', 'Database Persistence']);
    expect(result.missingFeatures).toEqual([]);
    expect(result.unknownFeatures).toEqual([]);
  });

  it('2. Some features are missing', () => {
    const project: ProjectInput = {
      id: 'p2',
      name: 'Client-Only App',
      github_url: 'https://github.com/example/client-only',
      checklist: [
        { feature: 'Setup Guide', status: 'Present' },
        { feature: 'Database Persistence', status: 'Missing' },
      ],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(true);
    expect(result.presentFeatures).toEqual(['Setup Guide']);
    expect(result.missingFeatures).toEqual(['Database Persistence']);
  });

  it('3. Some features are not stated (must NOT be treated as missing)', () => {
    const project: ProjectInput = {
      id: 'p3',
      name: 'Partial Docs App',
      github_url: 'https://github.com/example/partial-docs',
      checklist: [
        { feature: 'License', status: 'Present' },
        { feature: 'Automated Tests', status: 'Not stated' },
      ],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(true);
    expect(result.missingFeatures).toEqual([]);
    expect(result.unknownFeatures).toEqual(['Automated Tests']);
  });

  it('4. All features are unknown (Not stated)', () => {
    const project: ProjectInput = {
      id: 'p4',
      name: 'Minimal README App',
      github_url: 'https://github.com/example/minimal-readme',
      checklist: [
        { feature: 'Authentication', status: 'Not stated' },
        { feature: 'API Endpoints', status: 'Not stated' },
      ],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(true);
    expect(result.missingFeatures).toEqual([]);
    expect(result.unknownFeatures).toEqual(['Authentication', 'API Endpoints']);
  });

  it('5. Empty project data', () => {
    const result = evaluateProjectGapsFixture(null);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('6. Invalid project data (empty checklist)', () => {
    const project: ProjectInput = {
      id: 'p6',
      name: 'Broken Project',
      github_url: 'https://github.com/example/broken',
      checklist: [],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Project name or checklist is missing/empty.');
  });

  it('7. Duplicate features are flagged', () => {
    const project: ProjectInput = {
      id: 'p7',
      name: 'Duplicate Checklist App',
      github_url: 'https://github.com/example/dup-app',
      checklist: [
        { feature: 'Authentication', status: 'Present' },
        { feature: 'authentication', status: 'Present' },
      ],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate feature'))).toBe(true);
  });

  it('8. Incorrect or missing source links are flagged', () => {
    const project: ProjectInput = {
      id: 'p8',
      name: 'Bad Link App',
      github_url: 'not-a-valid-url',
      checklist: [{ feature: 'License', status: 'Present' }],
    };

    const result = evaluateProjectGapsFixture(project);
    expect(result.valid).toBe(false);
    expect(result.hasValidSourceLinks).toBe(false);
    expect(result.errors).toContain('Invalid or missing project GitHub source link.');
  });
});
