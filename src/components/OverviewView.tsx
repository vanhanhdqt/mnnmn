import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FolderOpen,
  ShieldCheck,
} from 'lucide-react';
import {
  SCALE_STAGES,
  calculateSupportWorkload,
  evaluateGoNoGoReadiness,
} from '../domain/onePersonCompany';
import {
  CORE_COMPETENCIES,
  GATE_DEFINITIONS,
  WEEKLY_ROADMAP,
} from '../domain/sopCatalog';
import {
  GATE_STATUS_META,
  evaluatePlatformReadiness,
  evaluateReleaseReadiness,
  formatVietnamDateTime,
  isGateCompleted,
} from '../domain/sopEngine';
import type { SopProject } from '../types/sop';
import { PWAInstallButton } from './PWAInstallControls';
import type { ActiveTab } from './AppHeader';

interface OverviewViewProps {
  project: SopProject;
  onOpenProjectModal: () => void;
  onOpenGate: (gateId: number) => void;
  onOpenOnePersonCompany: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  project,
  onOpenProjectModal,
  onOpenGate,
  onOpenOnePersonCompany,
  onNavigateTab,
}) => {
  const [referenceView, setReferenceView] = useState<'dashboard' | 'competencies' | 'roadmap'>('dashboard');
  const release = evaluateReleaseReadiness(project);
  const platforms = evaluatePlatformReadiness(project);
  const stageMeta =
    SCALE_STAGES.find((s) => s.id === project.companySop.scaleStage) ??
    SCALE_STAGES[0];
  const pendingApprovals = project.companySop.approvals.filter(
    (a) => a.decision === 'pending'
  ).length;
  const goNoGo = evaluateGoNoGoReadiness(project.companySop.goNoGoChecks);
  const workload = calculateSupportWorkload(project.companySop.supportWorkload);
  const completedGates = project.gates.filter((g) => isGateCompleted(g.status)).length;
  const activeGate =
    project.gates.find((g) => !isGateCompleted(g.status)) ??
    project.gates[project.gates.length - 1];
  const activeGateDef = GATE_DEFINITIONS.find((d) => d.id === activeGate.gateId);

  return (
    <div className="space-y-8">
      {/* Project Context Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>Dự án đang mở</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Phụ trách: {project.owner}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="tabular-nums">
                Cập nhật: {formatVietnamDateTime(project.updatedAt)}
              </span>
            </div>
            <h1
              className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {project.name}
            </h1>
            <p className="text-sm text-slate-600 md:text-base">
              {project.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onOpenProjectModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <FolderOpen className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Đổi / Tạo dự án</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenGate(activeGate.gateId)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Tiếp tục {activeGateDef?.code}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4 Key KPI Metrics Row */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 lg:grid-cols-4">
          <div>
            <div className="text-xs font-medium text-slate-500">Tiến độ 12 Cổng SOP</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {completedGates} / 12
            </div>
            <div className="mt-0.5 text-xs text-slate-600">
              Cổng hiện tại: {activeGateDef?.shortTitle}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Bao phủ yêu cầu Must</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {release.mustCoveragePercent}%
            </div>
            <div className="mt-0.5 text-xs text-slate-600 tabular-nums">
              {release.mustCoveredCount}/{release.mustCount} yêu cầu đạt test
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Lỗi Nghiêm trọng / Cao</div>
            <div
              className={`mt-1 text-2xl font-bold tabular-nums ${
                release.openCriticalHighDefects > 0
                  ? 'text-red-700'
                  : 'text-emerald-700'
              }`}
            >
              {release.openCriticalHighDefects}
            </div>
            <div className="mt-0.5 text-xs text-slate-600">
              {release.openCriticalHighDefects > 0
                ? 'Cần xử lý trước khi phát hành'
                : 'Không còn lỗi chặn phát hành'}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">Điều kiện Release Gate</div>
            <div className="mt-1 flex items-center gap-1.5 text-lg font-bold">
              {release.ready ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span className="text-emerald-700">Đủ điều kiện</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" aria-hidden="true" />
                  <span className="text-amber-700">Chưa đạt</span>
                </>
              )}
            </div>
            <div className="mt-0.5 text-xs text-slate-600 tabular-nums">
              Bảo mật Gate 9: {release.securityPassedCount}/{release.securityTotalCount}
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Platform Readiness Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Trạng thái đóng gói đa nền tảng (Web · Local · iPhone · Android)
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Kiểm tra tự động khả năng chạy và đóng gói thực chiến từ hồ sơ dự án hiện tại.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('packaging')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <span>Mở trung tâm đóng gói</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {platforms.map((item) => (
            <div
              key={item.platform}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {item.label}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    item.ready ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {item.ready ? 'Sẵn sàng' : 'Cần bổ sung'}
                </span>
              </div>
              <ul className="mt-2.5 space-y-1 text-xs text-slate-600">
                {item.checks.map((c) => (
                  <li key={c.label} className="flex items-start gap-1.5">
                    <span
                      className={c.ok ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}
                      aria-hidden="true"
                    >
                      {c.ok ? '✓' : '!'}
                    </span>
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* One-Person AI Software Company Summary Strip */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Hệ điều hành Công ty AI Một Người (SOP v1.0 · 1.000–10.000 KH)
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Quản trị 12 AI Agent, hàng đợi phê duyệt con người, sự cố SEV-1..4 và checklist mở rộng quy mô.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOnePersonCompany}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-900 bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <span>Mở điều hành 1 người</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-200 pt-4 lg:grid-cols-4">
          <div>
            <div className="text-xs text-slate-500">Giai đoạn quy mô</div>
            <div className="mt-1 text-base font-bold text-slate-900">
              {stageMeta.code}
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              {stageMeta.customerRange}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Chờ Founder duyệt</div>
            <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {pendingApprovals} yêu cầu
            </div>
            <div className="text-xs text-slate-600">Human Approval Gate</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Tải hỗ trợ Founder</div>
            <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {workload.founderHoursPerWeek} giờ/tuần
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              {workload.humanEscalatedTickets} ticket chuyển người
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Go/No-Go 1.000+ KH</div>
            <div className="mt-1 text-base font-bold text-slate-900 tabular-nums">
              {goNoGo.readinessPercent}%
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              {goNoGo.passedCount}/{goNoGo.applicableCount} tiêu chí đạt
            </div>
          </div>
        </div>
      </section>

      {/* Segmented Switch: 12-Gate Dashboard / 6 Core Competencies / 8-Week Curriculum */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Bảng điều phối SOP & Lộ trình năng lực
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Chọn bất kỳ cổng nào để cập nhật bằng chứng, tài liệu hoặc kiểm tra điều kiện chuyển cổng.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Chế độ xem SOP"
            className="inline-flex rounded-lg bg-slate-100 p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={referenceView === 'dashboard'}
              onClick={() => setReferenceView('dashboard')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                referenceView === 'dashboard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              12 Cổng tiến độ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={referenceView === 'competencies'}
              onClick={() => setReferenceView('competencies')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                referenceView === 'competencies'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              6 Năng lực lõi
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={referenceView === 'roadmap'}
              onClick={() => setReferenceView('roadmap')}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                referenceView === 'roadmap'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Lộ trình 8 tuần
            </button>
          </div>
        </div>

        {referenceView === 'dashboard' && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-3 pr-4">Cổng SOP</th>
                  <th className="py-3 pr-4">Trạng thái</th>
                  <th className="py-3 pr-4">Tiêu chí đạt</th>
                  <th className="py-3 pr-4">Tài liệu đầu ra</th>
                  <th className="py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {GATE_DEFINITIONS.map((def) => {
                  const state = project.gates.find((g) => g.gateId === def.id);
                  const status = state?.status ?? 'not_started';
                  const checked =
                    state?.checklist.filter((c) => c.checked).length ?? 0;
                  const total = state?.checklist.length ?? 0;
                  const meta = GATE_STATUS_META[status];

                  return (
                    <tr
                      key={def.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-slate-900">
                          {def.code}. {def.shortTitle}
                        </div>
                        <div className="text-xs text-slate-500">
                          {def.weekRef} · {def.ownerRole}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-700 tabular-nums">
                        {checked}/{total} mục
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-slate-600">
                        {def.deliverableFile}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenGate(def.id)}
                          className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100 whitespace-nowrap"
                        >
                          Mở cổng
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {referenceView === 'competencies' && (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {CORE_COMPETENCIES.map((comp) => {
              const doneCount = comp.gateIds.filter((gid) => {
                const g = project.gates.find((x) => x.gateId === gid);
                return g ? isGateCompleted(g.status) : false;
              }).length;
              return (
                <div
                  key={comp.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {comp.title}
                    </h3>
                    <span className="text-xs font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                      {doneCount}/{comp.gateIds.length} cổng
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    <strong>Câu hỏi lõi:</strong> {comp.question}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    <strong>Bằng chứng:</strong> {comp.evidence}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {referenceView === 'roadmap' && (
          <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
            {WEEKLY_ROADMAP.map((item) => (
              <div
                key={item.week}
                className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {item.week} — {item.focus}
                  </div>
                  <div className="text-xs text-slate-600">
                    Sản phẩm đầu ra: {item.deliverable}
                  </div>
                </div>
                <div className="text-xs font-medium text-slate-500 whitespace-nowrap">
                  {item.gateRange}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Release Gate Blockers Summary if any */}
      {!release.ready && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-amber-700 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-amber-900">
                  Các điểm đang chặn Release Gate (Cổng 10)
                </h2>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-amber-900">
                  {release.blockers.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('execution')}
              className="min-h-[40px] rounded-lg border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap shrink-0"
            >
              Xử lý kiểm thử
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
