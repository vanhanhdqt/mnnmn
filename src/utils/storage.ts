import { createEmptyCompanySopState } from '../domain/onePersonCompany';
import {
  createEmptyBusinessState,
  createEmptyOperationState,
  createSampleProject,
} from '../domain/sopCatalog';
import type { SopProject } from '../types/sop';

const STORAGE_KEY_PROJECTS = 'sop_builder_projects_v1';
const STORAGE_KEY_ACTIVE_ID = 'sop_builder_active_project_id_v1';

export interface WorkspaceState {
  projects: SopProject[];
  activeProjectId: string;
}

export function normalizeProject(project: SopProject): SopProject {
  const sample = createSampleProject();
  const isSample = project.id === sample.id;
  return {
    ...project,
    business: project.business ?? (isSample ? sample.business : createEmptyBusinessState()),
    operations: project.operations ?? (isSample ? sample.operations : createEmptyOperationState()),
    companySop: project.companySop ?? (isSample ? sample.companySop : createEmptyCompanySopState()),
  };
}

export function loadWorkspaceState(): WorkspaceState {
  try {
    const rawProjects = localStorage.getItem(STORAGE_KEY_PROJECTS);
    const rawActiveId = localStorage.getItem(STORAGE_KEY_ACTIVE_ID);

    if (rawProjects) {
      const parsed = JSON.parse(rawProjects) as SopProject[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const normalized = parsed.map(normalizeProject);
        const activeExists = normalized.some((p) => p.id === rawActiveId);
        return {
          projects: normalized,
          activeProjectId:
            activeExists && rawActiveId ? rawActiveId : normalized[0].id,
        };
      }
    }
  } catch {
    // Fallback cleanly to deterministic sample project if storage is corrupted
  }

  const sample = createSampleProject();
  return {
    projects: [sample],
    activeProjectId: sample.id,
  };
}

export function saveWorkspaceState(state: WorkspaceState): void {
  try {
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(state.projects));
    localStorage.setItem(STORAGE_KEY_ACTIVE_ID, state.activeProjectId);
  } catch {
    // Ignore storage quota errors silently
  }
}
