import { useEffect, useState } from 'react';
import { AiEnginesView } from './components/AiEnginesView';
import { AppHeader, MobileBottomNav, type ActiveTab } from './components/AppHeader';
import { BuildBacklogView } from './components/BuildBacklogView';
import { GatesWorkspaceView } from './components/GatesWorkspaceView';
import { OnePersonCompanyView } from './components/OnePersonCompanyView';
import { OverviewView } from './components/OverviewView';
import { PackagingDeployView } from './components/PackagingDeployView';
import { OfflineIndicator } from './components/PWAInstallControls';
import { ProjectModal } from './components/ProjectModal';
import { QualitySecurityView } from './components/QualitySecurityView';
import type {
  BuildTaskItem,
  BusinessBuilderState,
  CompetitorItem,
  CustomerSupportTicket,
  DefectItem,
  DefectStatus,
  GateState,
  ImprovementItem,
  OnePersonCompanyState,
  OperationLedgerEntry,
  PlatformPackageConfig,
  RequirementItem,
  SopProject,
  TestCaseItem,
  TestStatus,
} from './types/sop';
import { downloadProjectAsZip } from './utils/packager';
import { loadWorkspaceState, saveWorkspaceState } from './utils/storage';

export default function App() {
  const [workspace, setWorkspace] = useState(() => loadWorkspaceState());
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [enginesSubTab, setEnginesSubTab] = useState<'engines' | 'company'>('engines');
  const [executionSubTab, setExecutionSubTab] = useState<'prd' | 'qa'>('prd');
  const [selectedGateId, setSelectedGateId] = useState<number>(0);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isExportingZip, setIsExportingZip] = useState(false);

  useEffect(() => {
    saveWorkspaceState(workspace);
  }, [workspace]);

  const activeProject =
    workspace.projects.find((p) => p.id === workspace.activeProjectId) ??
    workspace.projects[0];

  const updateActiveProject = (
    updater: (project: SopProject) => SopProject
  ) => {
    const now = new Date().toISOString();
    setWorkspace((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === activeProject.id ? { ...updater(p), updatedAt: now } : p
      ),
    }));
  };

  const handleOpenGate = (gateId: number) => {
    setSelectedGateId(gateId);
    setActiveTab('gates');
  };

  const handleUpdateGate = (gateId: number, patch: Partial<GateState>) => {
    const now = new Date().toISOString();
    updateActiveProject((proj) => ({
      ...proj,
      gates: proj.gates.map((g) =>
        g.gateId === gateId ? { ...g, ...patch, updatedAt: now } : g
      ),
    }));
  };

  const handleAddRequirement = (req: RequirementItem) => {
    updateActiveProject((proj) => ({
      ...proj,
      requirements: [...proj.requirements, req],
    }));
  };

  const handleDeleteRequirement = (reqId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      requirements: proj.requirements.filter((r) => r.id !== reqId),
    }));
  };

  const handleAddTask = (task: BuildTaskItem) => {
    updateActiveProject((proj) => ({
      ...proj,
      tasks: [...proj.tasks, task],
    }));
  };

  const handleUpdateTaskStatus = (
    taskId: string,
    status: BuildTaskItem['status']
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      tasks: proj.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      tasks: proj.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleAddTestCase = (tc: TestCaseItem) => {
    updateActiveProject((proj) => ({
      ...proj,
      testCases: [...proj.testCases, tc],
    }));
  };

  const handleUpdateTestStatus = (
    tcId: string,
    status: TestStatus,
    actual?: string
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      testCases: proj.testCases.map((tc) =>
        tc.id === tcId
          ? { ...tc, status, actual: actual ?? tc.actual }
          : tc
      ),
    }));
  };

  const handleDeleteTestCase = (tcId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      testCases: proj.testCases.filter((tc) => tc.id !== tcId),
    }));
  };

  const handleAddDefect = (defect: DefectItem) => {
    updateActiveProject((proj) => ({
      ...proj,
      defects: [...proj.defects, defect],
    }));
  };

  const handleUpdateDefectStatus = (
    defectId: string,
    status: DefectStatus
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      defects: proj.defects.map((d) =>
        d.id === defectId ? { ...d, status } : d
      ),
    }));
  };

  const handleDeleteDefect = (defectId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      defects: proj.defects.filter((d) => d.id !== defectId),
    }));
  };

  const handleToggleSecurityCheck = (checkId: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      securityChecks: proj.securityChecks.map((item) =>
        item.id === checkId ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleUpdatePackaging = (patch: Partial<PlatformPackageConfig>) => {
    updateActiveProject((proj) => ({
      ...proj,
      packaging: { ...proj.packaging, ...patch },
    }));
  };

  // 3-Engine AI handlers
  const handleUpdateBusiness = (patch: Partial<BusinessBuilderState>) => {
    updateActiveProject((proj) => ({
      ...proj,
      business: { ...proj.business, ...patch },
    }));
  };

  const handleAddCompetitor = (comp: CompetitorItem) => {
    updateActiveProject((proj) => ({
      ...proj,
      business: {
        ...proj.business,
        competitors: [...proj.business.competitors, comp],
      },
    }));
  };

  const handleDeleteCompetitor = (id: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      business: {
        ...proj.business,
        competitors: proj.business.competitors.filter((c) => c.id !== id),
      },
    }));
  };

  const handleAddTicket = (ticket: CustomerSupportTicket) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        tickets: [ticket, ...proj.operations.tickets],
      },
    }));
  };

  const handleUpdateTicketStatus = (
    id: string,
    status: CustomerSupportTicket['status']
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        tickets: proj.operations.tickets.map((t) =>
          t.id === id ? { ...t, status } : t
        ),
      },
    }));
  };

  const handleDeleteTicket = (id: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        tickets: proj.operations.tickets.filter((t) => t.id !== id),
      },
    }));
  };

  const handleAddLedgerEntry = (entry: OperationLedgerEntry) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        ledger: [entry, ...proj.operations.ledger],
      },
    }));
  };

  const handleDeleteLedgerEntry = (id: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        ledger: proj.operations.ledger.filter((l) => l.id !== id),
      },
    }));
  };

  const handleAddImprovement = (item: ImprovementItem) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        improvements: [item, ...proj.operations.improvements],
      },
    }));
  };

  const handleUpdateImprovementStatus = (
    id: string,
    status: ImprovementItem['status']
  ) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        improvements: proj.operations.improvements.map((i) =>
          i.id === id ? { ...i, status } : i
        ),
      },
    }));
  };

  const handleDeleteImprovement = (id: string) => {
    updateActiveProject((proj) => ({
      ...proj,
      operations: {
        ...proj.operations,
        improvements: proj.operations.improvements.filter((i) => i.id !== id),
      },
    }));
  };

  const handleUpdateCompanySop = (patch: Partial<OnePersonCompanyState>) => {
    updateActiveProject((proj) => ({
      ...proj,
      companySop: { ...proj.companySop, ...patch },
    }));
  };

  const handleCreateOrImportProject = (newProj: SopProject) => {
    setWorkspace((prev) => {
      const exists = prev.projects.some((p) => p.id === newProj.id);
      const nextProjects = exists
        ? prev.projects.map((p) => (p.id === newProj.id ? newProj : p))
        : [newProj, ...prev.projects];
      return {
        projects: nextProjects,
        activeProjectId: newProj.id,
      };
    });
    setSelectedGateId(0);
  };

  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      await downloadProjectAsZip(activeProject);
    } finally {
      setIsExportingZip(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-24 md:pb-12">
      <AppHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportZip={handleExportZip}
        isExporting={isExportingZip}
      />

      <main className="mx-auto max-w-[1440px] px-4 py-6 md:px-6 md:py-8">
        {activeTab === 'overview' && (
          <OverviewView
            project={activeProject}
            onOpenProjectModal={() => setIsProjectModalOpen(true)}
            onOpenGate={handleOpenGate}
            onOpenOnePersonCompany={() => {
              setEnginesSubTab('company');
              setActiveTab('engines');
            }}
            onNavigateTab={(tab) => {
              if (tab === 'execution') {
                setExecutionSubTab('qa');
              }
              setActiveTab(tab);
            }}
          />
        )}

        {activeTab === 'engines' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
              <div className="text-sm font-semibold text-slate-900">
                Hệ thống Điều hành AI & Công ty 1 Người
              </div>
              <div
                role="tablist"
                aria-label="Phân hệ Bộ máy AI và Công ty 1 Người"
                className="inline-flex rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={enginesSubTab === 'engines'}
                  onClick={() => setEnginesSubTab('engines')}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    enginesSubTab === 'engines'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  3 Bộ máy AI
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={enginesSubTab === 'company'}
                  onClick={() => setEnginesSubTab('company')}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    enginesSubTab === 'company'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Công ty AI 1 người (SOP v1.0)
                </button>
              </div>
            </div>

            {enginesSubTab === 'engines' ? (
              <AiEnginesView
                project={activeProject}
                onOpenGate={handleOpenGate}
                onUpdateBusiness={handleUpdateBusiness}
                onAddCompetitor={handleAddCompetitor}
                onDeleteCompetitor={handleDeleteCompetitor}
                onAddTicket={handleAddTicket}
                onUpdateTicketStatus={handleUpdateTicketStatus}
                onDeleteTicket={handleDeleteTicket}
                onAddLedgerEntry={handleAddLedgerEntry}
                onDeleteLedgerEntry={handleDeleteLedgerEntry}
                onAddImprovement={handleAddImprovement}
                onUpdateImprovementStatus={handleUpdateImprovementStatus}
                onDeleteImprovement={handleDeleteImprovement}
              />
            ) : (
              <OnePersonCompanyView
                project={activeProject}
                onUpdateCompanySop={handleUpdateCompanySop}
              />
            )}
          </div>
        )}

        {activeTab === 'gates' && (
          <GatesWorkspaceView
            project={activeProject}
            selectedGateId={selectedGateId}
            onSelectGate={setSelectedGateId}
            onUpdateGate={handleUpdateGate}
          />
        )}

        {activeTab === 'execution' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
              <div className="text-sm font-semibold text-slate-900">
                Thực thi & Đảm bảo chất lượng
              </div>
              <div
                role="tablist"
                aria-label="Phân hệ Thực thi và QA"
                className="inline-flex rounded-lg bg-slate-100 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={executionSubTab === 'prd'}
                  onClick={() => setExecutionSubTab('prd')}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    executionSubTab === 'prd'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  PRD & Task Build
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={executionSubTab === 'qa'}
                  onClick={() => setExecutionSubTab('qa')}
                  className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    executionSubTab === 'qa'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Kiểm thử, Lỗi & Bảo mật
                </button>
              </div>
            </div>

            {executionSubTab === 'prd' ? (
              <BuildBacklogView
                project={activeProject}
                onAddRequirement={handleAddRequirement}
                onDeleteRequirement={handleDeleteRequirement}
                onAddTask={handleAddTask}
                onUpdateTaskStatus={handleUpdateTaskStatus}
                onDeleteTask={handleDeleteTask}
              />
            ) : (
              <QualitySecurityView
                project={activeProject}
                onAddTestCase={handleAddTestCase}
                onUpdateTestStatus={handleUpdateTestStatus}
                onDeleteTestCase={handleDeleteTestCase}
                onAddDefect={handleAddDefect}
                onUpdateDefectStatus={handleUpdateDefectStatus}
                onDeleteDefect={handleDeleteDefect}
                onToggleSecurityCheck={handleToggleSecurityCheck}
              />
            )}
          </div>
        )}

        {activeTab === 'packaging' && (
          <PackagingDeployView
            project={activeProject}
            onUpdatePackaging={handleUpdatePackaging}
            onImportProject={handleCreateOrImportProject}
          />
        )}
      </main>

      <MobileBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      <OfflineIndicator />

      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        projects={workspace.projects}
        activeProjectId={workspace.activeProjectId}
        onSelectProject={(id) => {
          setWorkspace((prev) => ({ ...prev, activeProjectId: id }));
          setSelectedGateId(0);
        }}
        onCreateProject={handleCreateOrImportProject}
      />
    </div>
  );
}
