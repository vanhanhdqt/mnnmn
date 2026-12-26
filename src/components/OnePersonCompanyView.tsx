import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  AGENT_PERMISSION_MATRIX,
  HIRING_OUTSOURCE_ORDER,
  MARKET_FILTER_CRITERIA,
  SCALE_STAGES,
  SOP_COMPANY_PROMPTS,
  SUPPORT_TIERS,
  buildWeeklyOperatingReviewMarkdown,
  calculateSupportWorkload,
  evaluateGoNoGoReadiness,
  evaluateMarketFilter,
  evaluateScaleCapacityFormula,
} from '../domain/onePersonCompany';
import type {
  ApprovalRequestItem,
  GoNoGoCheckItem,
  GoNoGoStatus,
  IncidentRecordItem,
  IncidentSeverity,
  MarketFilterScores,
  OnePersonCompanyState,
  ScaleStageId,
  Severity,
  SopProject,
  SupportWorkloadModel,
} from '../types/sop';

type CompanySubTab = 'scale' | 'agents' | 'governance' | 'playbook';

interface OnePersonCompanyViewProps {
  project: SopProject;
  onUpdateCompanySop: (patch: Partial<OnePersonCompanyState>) => void;
}

const GO_NOGO_GROUP_LABELS: Record<GoNoGoCheckItem['group'], string> = {
  product_market: '1. Sản phẩm & Thị trường',
  tech_reliability: '2. Kỹ thuật & Độ tin cậy',
  security_data: '3. Bảo mật & Dữ liệu',
  ai_automation: '4. AI & Tự động hóa',
  business_ops: '5. Kinh doanh & Vận hành',
};

export const OnePersonCompanyView: React.FC<OnePersonCompanyViewProps> = ({
  project,
  onUpdateCompanySop,
}) => {
  const company = project.companySop;
  const [subTab, setSubTab] = useState<CompanySubTab>('scale');

  // Original SOP_7070bcf8.md modal viewer
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [docContent, setDocContent] = useState<string>('');
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  // Approval form state
  const [aprAgent, setAprAgent] = useState('Finance Ops Agent');
  const [aprAction, setAprAction] = useState('');
  const [aprResource, setAprResource] = useState('');
  const [aprRisk, setAprRisk] = useState<Severity>('high');
  const [aprCost, setAprCost] = useState('0');
  const [aprEvidence, setAprEvidence] = useState('');
  const [aprErr, setAprErr] = useState<string | null>(null);

  // Incident form state
  const [incSeverity, setIncSeverity] = useState<IncidentSeverity>('SEV-2');
  const [incSummary, setIncSummary] = useState('');
  const [incSystems, setIncSystems] = useState('');
  const [incContainment, setIncContainment] = useState('');
  const [incErr, setIncErr] = useState<string | null>(null);

  // Copy states
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [copiedWeekly, setCopiedWeekly] = useState(false);

  const marketEval = evaluateMarketFilter(company.marketFilter);
  const workload = calculateSupportWorkload(company.supportWorkload);
  const goNoGo = evaluateGoNoGoReadiness(company.goNoGoChecks);
  const capacity = evaluateScaleCapacityFormula(project);
  const weeklyMarkdown = buildWeeklyOperatingReviewMarkdown(project);

  const openOriginalSopModal = async () => {
    setIsDocOpen(true);
    if (docContent) return;
    setDocLoading(true);
    setDocError(null);
    try {
      const res = await fetch('/assets/aistudio/SOP_7070bcf8.md');
      if (!res.ok) {
        throw new Error('Không thể tải tệp SOP gốc');
      }
      const text = await res.text();
      setDocContent(text);
    } catch {
      setDocError(
        'Không thể tải trực tiếp nội dung từ /assets/aistudio/SOP_7070bcf8.md. Bạn có thể mở liên kết tệp gốc ở góc trên.'
      );
    } finally {
      setDocLoading(false);
    }
  };

  const handleMarketScoreChange = (
    key: keyof MarketFilterScores,
    val: number
  ) => {
    onUpdateCompanySop({
      marketFilter: {
        ...company.marketFilter,
        [key]: Math.min(5, Math.max(1, val)),
      },
    });
  };

  const handleWorkloadChange = (patch: Partial<SupportWorkloadModel>) => {
    onUpdateCompanySop({
      supportWorkload: {
        ...company.supportWorkload,
        ...patch,
      },
    });
  };

  const handleCreateApproval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aprAction.trim() || !aprResource.trim()) {
      setAprErr('Vui lòng nhập Hành động cần duyệt và Đối tượng tác động.');
      return;
    }
    const cost = Math.max(0, Math.round(Number(aprCost || 0)));
    const newItem: ApprovalRequestItem = {
      id: `APR-${Date.now().toString().slice(-6)}`,
      requestingAgent: aprAgent,
      action: aprAction.trim(),
      resource: aprResource.trim(),
      reason: 'Đề xuất từ luồng vận hành AI cần Founder kiểm duyệt.',
      riskLevel: aprRisk,
      reversibility: aprRisk === 'critical' ? 'irreversible' : 'partially_reversible',
      estimatedCostVnd: Number.isNaN(cost) ? 0 : cost,
      validationEvidence: aprEvidence.trim() || 'Chưa đính kèm bằng chứng kiểm tra',
      decision: 'pending',
      decisionNote: '',
      createdAt: new Date().toISOString(),
    };
    onUpdateCompanySop({ approvals: [newItem, ...company.approvals] });
    setAprAction('');
    setAprResource('');
    setAprCost('0');
    setAprEvidence('');
    setAprErr(null);
  };

  const handleApprovalDecision = (
    id: string,
    decision: ApprovalRequestItem['decision']
  ) => {
    onUpdateCompanySop({
      approvals: company.approvals.map((a) =>
        a.id === id
          ? {
              ...a,
              decision,
              decisionNote:
                decision === 'approved'
                  ? `Founder (${project.owner}) đã duyệt.`
                  : decision === 'rejected'
                    ? `Founder (${project.owner}) từ chối thực thi.`
                    : '',
            }
          : a
      ),
    });
  };

  const handleDeleteApproval = (id: string) => {
    onUpdateCompanySop({
      approvals: company.approvals.filter((a) => a.id !== id),
    });
  };

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incSummary.trim() || !incContainment.trim()) {
      setIncErr('Vui lòng nhập Mô tả sự cố và Hành động cô lập ban đầu.');
      return;
    }
    const newInc: IncidentRecordItem = {
      id: `INC-${Date.now().toString().slice(-6)}`,
      severity: incSeverity,
      summary: incSummary.trim(),
      systemsAffected: incSystems.trim() || 'Hệ thống chính',
      tenantsAffected: 'Đang xác minh phạm vi',
      containmentActions: incContainment.trim(),
      rootCause: 'Đang điều tra nguyên nhân gốc',
      status: 'investigating',
      owner: project.owner,
      detectedAt: new Date().toISOString(),
    };
    onUpdateCompanySop({ incidents: [newInc, ...company.incidents] });
    setIncSummary('');
    setIncSystems('');
    setIncContainment('');
    setIncErr(null);
  };

  const handleUpdateIncidentStatus = (
    id: string,
    status: IncidentRecordItem['status']
  ) => {
    onUpdateCompanySop({
      incidents: company.incidents.map((inc) =>
        inc.id === id ? { ...inc, status } : inc
      ),
    });
  };

  const handleDeleteIncident = (id: string) => {
    onUpdateCompanySop({
      incidents: company.incidents.filter((inc) => inc.id !== id),
    });
  };

  const handleToggleAgent = (id: string) => {
    onUpdateCompanySop({
      agents: company.agents.map((ag) =>
        ag.id === id ? { ...ag, active: !ag.active } : ag
      ),
    });
  };

  const handleUpdateGoNoGo = (id: string, status: GoNoGoStatus) => {
    onUpdateCompanySop({
      goNoGoChecks: company.goNoGoChecks.map((item) =>
        item.id === id ? { ...item, status } : item
      ),
    });
  };

  const handleToggleNinetyDay = (id: string) => {
    onUpdateCompanySop({
      ninetyDayPlan: company.ninetyDayPlan.map((m) =>
        m.id === id ? { ...m, completed: !m.completed } : m
      ),
    });
  };

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      // Ignore clipboard failure
    }
  };

  const downloadWeeklyReport = () => {
    const blob = new Blob([weeklyMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly-operating-review-${project.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const pendingApprovalsCount = company.approvals.filter(
    (a) => a.decision === 'pending'
  ).length;
  const openIncidentsCount = company.incidents.filter(
    (i) => i.status !== 'resolved'
  ).length;

  return (
    <div className="space-y-6">
      {/* Header + Sub-navigation */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
              SOP – Công ty Phần mềm AI Một Người (1.000–10.000 khách hàng)
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              AI thực thi có giới hạn quyền hạn; con người giữ trách nhiệm cuối cùng về sản phẩm, tài chính, dữ liệu, pháp lý và sự cố.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openOriginalSopModal}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Xem SOP gốc v1.0</span>
            </button>
            <a
              href="/assets/aistudio/SOP_7070bcf8.md"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap"
            >
              <span>Mở tệp .md</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Phân hệ Công ty AI Một Người"
          className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'scale'}
            onClick={() => setSubTab('scale')}
            className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
              subTab === 'scale'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div>1. Quy mô & Thị trường</div>
            <div className={`mt-0.5 font-normal ${subTab === 'scale' ? 'text-slate-300' : 'text-slate-500'}`}>
              Năng lực {capacity.overallPercent}% · Tải {workload.founderHoursPerWeek}h/tuần
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'agents'}
            onClick={() => setSubTab('agents')}
            className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
              subTab === 'agents'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div>2. 12 Agent & Phê duyệt</div>
            <div className={`mt-0.5 font-normal ${subTab === 'agents' ? 'text-slate-300' : 'text-slate-500'}`}>
              Chờ Founder duyệt: {pendingApprovalsCount}
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'governance'}
            onClick={() => setSubTab('governance')}
            className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
              subTab === 'governance'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div>3. Sự cố & Go/No-Go 1.000+</div>
            <div className={`mt-0.5 font-normal ${subTab === 'governance' ? 'text-slate-300' : 'text-slate-500'}`}>
              Sự cố mở: {openIncidentsCount} · Sẵn sàng: {goNoGo.readinessPercent}%
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'playbook'}
            onClick={() => setSubTab('playbook')}
            className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
              subTab === 'playbook'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <div>4. 90 ngày, Prompt & Báo cáo</div>
            <div className={`mt-0.5 font-normal ${subTab === 'playbook' ? 'text-slate-300' : 'text-slate-500'}`}>
              {company.ninetyDayPlan.filter((m) => m.completed).length}/{company.ninetyDayPlan.length} mốc · Weekly Review
            </div>
          </button>
        </div>
      </section>

      {/* SUB-TAB 1: SCALE, MARKET FILTER & SUPPORT WORKLOAD */}
      {subTab === 'scale' && (
        <div className="space-y-6">
          {/* Scale Capacity Formula & Bottleneck */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Công thức năng lực phục vụ quy mô (Mục 1.2)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Sản phẩm chuẩn hóa × Tự phục vụ × Tự động hóa × Quan sát hạ tầng × Kiểm soát rủi ro. Điểm nghẽn thấp nhất quyết định trần tăng trưởng.
                </p>
              </div>
              <div className="text-xs font-semibold text-amber-800">
                Điểm nghẽn hiện tại: {capacity.bottleneck.label} ({capacity.bottleneck.scorePercent}%)
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {capacity.factors.map((f) => {
                const isBottleneck = f.key === capacity.bottleneck.key && f.scorePercent < 85;
                return (
                  <div
                    key={f.key}
                    className={`rounded-xl border p-3.5 ${
                      isBottleneck
                        ? 'border-amber-300 bg-amber-50/70'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="text-xs font-medium text-slate-700">{f.label}</div>
                    <div className="mt-1.5 text-xl font-bold text-slate-900 tabular-nums">
                      {f.scorePercent}%
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 4 Scale Stages (A -> D) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Lộ trình mở rộng theo quy mô (Giai đoạn A – D)
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              {SCALE_STAGES.map((stage) => {
                const active = company.scaleStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onUpdateCompanySop({ scaleStage: stage.id as ScaleStageId })}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-blue-700 bg-blue-50/50 ring-1 ring-blue-700'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-blue-700">{stage.code}</span>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                          {stage.customerRange}
                        </span>
                      </div>
                      <div className="mt-1 text-sm font-semibold text-slate-900">
                        {stage.title}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">{stage.goal}</p>
                    </div>
                    <div className="mt-3 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
                      <strong>Qua giai đoạn:</strong> {stage.exitGate}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 8-Criteria Market Filter + Support Workload Forecast */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Market Filter 8 Criteria */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Bộ lọc chọn thị trường tinh gọn (8 tiêu chí)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Chấm 1–5 điểm theo mục 2.1. Không xây chỉ vì AI làm được.
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-lg font-bold text-slate-900 tabular-nums">
                    {marketEval.totalScore}/{marketEval.maxScore}
                  </div>
                  <div
                    className={`text-xs font-semibold ${
                      marketEval.verdict === 'strong'
                        ? 'text-emerald-700'
                        : marketEval.verdict === 'caution'
                          ? 'text-amber-700'
                          : 'text-red-700'
                    }`}
                  >
                    {marketEval.verdict === 'strong'
                      ? 'Phù hợp mô hình 1 người'
                      : marketEval.verdict === 'caution'
                        ? 'Cần chuẩn hóa thêm'
                        : 'Rủi ro cao / Quá rộng'}
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {MARKET_FILTER_CRITERIA.map((item) => (
                  <div
                    key={item.key}
                    className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">
                        {item.label}
                      </div>
                      <div className="text-xs text-slate-600">{item.question}</div>
                    </div>
                    <select
                      aria-label={`Điểm ${item.label}`}
                      value={company.marketFilter[item.key]}
                      onChange={(e) =>
                        handleMarketScoreChange(item.key, Number(e.target.value))
                      }
                      className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 shrink-0 tabular-nums"
                    >
                      <option value={5}>5 — Rất tốt</option>
                      <option value={4}>4 — Tốt</option>
                      <option value={3}>3 — Trung bình</option>
                      <option value={2}>2 — Yếu</option>
                      <option value={1}>1 — Rất yếu</option>
                    </select>
                  </div>
                ))}
              </div>

              {marketEval.weakCriteria.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Tiêu chí yếu (≤ 2 điểm):</strong> {marketEval.weakCriteria.join(', ')}. Cần thu hẹp phân khúc hoặc tự phục vụ trước khi mở rộng.
                </div>
              )}
            </section>

            {/* Support Workload Estimator & L0-L3 Tiers */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Ước lượng tải hỗ trợ & Ngưỡng quá tải Founder (Mục 6.5 & 13)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Tính số giờ Founder phải trực tiếp xử lý mỗi tuần từ dữ liệu thực tế thay vì giả định AI xử lý 100%.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="wl-customers" className="block text-xs font-medium text-slate-700">
                      Tổng số khách hàng
                    </label>
                    <input
                      id="wl-customers"
                      type="number"
                      min={0}
                      value={company.supportWorkload.totalCustomers}
                      onChange={(e) =>
                        handleWorkloadChange({
                          totalCustomers: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="wl-rate" className="block text-xs font-medium text-slate-700">
                      Tỉ lệ tạo ticket / tuần (%)
                    </label>
                    <input
                      id="wl-rate"
                      type="number"
                      min={0}
                      max={100}
                      step={0.5}
                      value={company.supportWorkload.weeklyTicketRatePercent}
                      onChange={(e) =>
                        handleWorkloadChange({
                          weeklyTicketRatePercent: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="wl-ai" className="block text-xs font-medium text-slate-700">
                      AI giải quyết đã kiểm chứng (%)
                    </label>
                    <input
                      id="wl-ai"
                      type="number"
                      min={0}
                      max={100}
                      value={company.supportWorkload.aiVerifiedResolutionPercent}
                      onChange={(e) =>
                        handleWorkloadChange({
                          aiVerifiedResolutionPercent: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="wl-min" className="block text-xs font-medium text-slate-700">
                      Phút xử lý / ticket chuyển người
                    </label>
                    <input
                      id="wl-min"
                      type="number"
                      min={1}
                      value={company.supportWorkload.minutesPerHumanTicket}
                      onChange={(e) =>
                        handleWorkloadChange({
                          minutesPerHumanTicket: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <div>
                    <div className="text-[11px] text-slate-500">Ticket / tuần</div>
                    <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                      {workload.weeklyTotalTickets}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Chuyển người thật</div>
                    <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                      {workload.humanEscalatedTickets}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Giờ Founder / tuần</div>
                    <div
                      className={`mt-0.5 text-base font-bold tabular-nums ${
                        workload.needsHumanSupportOrAutomation
                          ? 'text-red-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {workload.founderHoursPerWeek} giờ
                    </div>
                  </div>
                </div>

                {workload.needsHumanSupportOrAutomation && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                    <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <strong>Cảnh báo nút thắt Founder (&gt; 12 giờ/tuần):</strong> Cần sửa điểm gây ticket lặp trong onboarding hoặc thuê ngoài theo thứ tự Mục 13.
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  Phân tầng hỗ trợ L0–L3 & Thứ tự thuê ngoài
                </h3>
                <div className="mt-2.5 space-y-2">
                  {SUPPORT_TIERS.map((t) => (
                    <div
                      key={t.tier}
                      className="rounded-lg border border-slate-200 p-2.5 text-xs"
                    >
                      <div className="font-semibold text-slate-900">
                        {t.tier} · <span className="font-normal text-slate-600">{t.scope}</span>
                      </div>
                      <div className="mt-0.5 text-slate-600">
                        <strong>Chuyển người:</strong> {t.escalationRule}
                      </div>
                    </div>
                  ))}
                </div>
                <ul className="mt-3 space-y-1 text-xs text-slate-600">
                  {HIRING_OUTSOURCE_ORDER.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: 12 AI AGENTS, PERMISSION MATRIX & HUMAN APPROVAL INBOX */}
      {subTab === 'agents' && (
        <div className="space-y-6">
          {/* Human Approval Queue (Phụ lục A) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Hàng đợi Phê duyệt Con người (Human Approval Gate — Phụ lục A)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Agent không được tự duyệt hành động liên quan tiền, dữ liệu nhạy cảm, quyền admin, production hoặc pháp lý.
                </p>
              </div>
              <span className="text-xs font-semibold text-amber-700 tabular-nums">
                Đang chờ duyệt: {pendingApprovalsCount}
              </span>
            </div>

            <form
              onSubmit={handleCreateApproval}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            >
              {aprErr && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {aprErr}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="apr-agent" className="block text-xs font-medium text-slate-700">
                    Agent đề xuất
                  </label>
                  <select
                    id="apr-agent"
                    value={aprAgent}
                    onChange={(e) => setAprAgent(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    {company.agents.map((ag) => (
                      <option key={ag.id} value={ag.name}>
                        {ag.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="apr-action" className="block text-xs font-medium text-slate-700">
                    Hành động đề xuất *
                  </label>
                  <input
                    id="apr-action"
                    type="text"
                    value={aprAction}
                    onChange={(e) => setAprAction(e.target.value)}
                    placeholder="Hoàn tiền / Deploy bản v1.1"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="apr-res" className="block text-xs font-medium text-slate-700">
                    Đối tượng / Tài nguyên *
                  </label>
                  <input
                    id="apr-res"
                    type="text"
                    value={aprResource}
                    onChange={(e) => setAprResource(e.target.value)}
                    placeholder="Khách hàng / Production API"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="apr-risk" className="block text-xs font-medium text-slate-700">
                    Mức rủi ro & Chi phí (VND)
                  </label>
                  <div className="mt-1 flex gap-2">
                    <select
                      id="apr-risk"
                      value={aprRisk}
                      onChange={(e) => setAprRisk(e.target.value as Severity)}
                      className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                    <input
                      aria-label="Chi phí ước tính VND"
                      type="number"
                      min={0}
                      value={aprCost}
                      onChange={(e) => setAprCost(e.target.value)}
                      className="w-1/2 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs text-slate-900 tabular-nums"
                    />
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="apr-ev" className="block text-xs font-medium text-slate-700">
                    Bằng chứng kiểm chứng (Test / Đối soát)
                  </label>
                  <input
                    id="apr-ev"
                    type="text"
                    value={aprEvidence}
                    onChange={(e) => setAprEvidence(e.target.value)}
                    placeholder="Test pass 100%, đã đối soát giao dịch"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Gửi yêu cầu duyệt</span>
                </button>
              </div>
            </form>

            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
              {company.approvals.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  Hàng đợi phê duyệt đang trống.
                </div>
              ) : (
                company.approvals.map((apr) => (
                  <div
                    key={apr.id}
                    className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-900">{apr.id}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-blue-700">{apr.requestingAgent}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold uppercase ${
                            apr.riskLevel === 'critical' || apr.riskLevel === 'high'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {apr.riskLevel}
                        </span>
                        {apr.estimatedCostVnd > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-slate-700 tabular-nums">
                              {new Intl.NumberFormat('vi-VN').format(apr.estimatedCostVnd)} đ
                            </span>
                          </>
                        )}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{apr.action}</div>
                      <div className="text-xs text-slate-600">
                        <strong>Tài nguyên:</strong> {apr.resource} · <strong>Bằng chứng:</strong> {apr.validationEvidence}
                      </div>
                      {apr.decisionNote && (
                        <div className="text-xs text-emerald-700">{apr.decisionNote}</div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {apr.decision === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApprovalDecision(apr.id, 'approved')}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Duyệt</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApprovalDecision(apr.id, 'rejected')}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            <span>Từ chối</span>
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-xs font-semibold ${
                            apr.decision === 'approved' ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {apr.decision === 'approved' ? 'Đã phê duyệt' : 'Đã từ chối'}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteApproval(apr.id)}
                        aria-label={`Xóa yêu cầu ${apr.id}`}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 12 Specialized Agents + Permission Matrix */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 lg:col-span-2">
              <h2 className="text-base font-bold text-slate-900">
                Sơ đồ tổ chức ảo: 12 Vai trò AI chuyên biệt (Mục 3.2)
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {company.agents.map((ag) => (
                  <div
                    key={ag.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{ag.name}</span>
                        <button
                          type="button"
                          onClick={() => handleToggleAgent(ag.id)}
                          className={`text-xs font-semibold ${
                            ag.active ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {ag.active ? 'Đang kích hoạt' : 'Tạm dừng'}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{ag.mission}</p>
                    </div>
                    <div className="mt-2.5 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
                      <strong>Đầu ra:</strong> {ag.requiredOutput}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-base font-bold text-slate-900">
                Ma trận quyền hạn AI Agent (Mục 8.2)
              </h2>
              <div className="mt-4 space-y-2.5">
                {AGENT_PERMISSION_MATRIX.map((row) => (
                  <div
                    key={row.action}
                    className={`rounded-xl border p-3 text-xs ${
                      row.level === 'forbid'
                        ? 'border-red-200 bg-red-50/60'
                        : row.level === 'approval'
                          ? 'border-amber-200 bg-amber-50/60'
                          : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="font-semibold text-slate-900">{row.action}</div>
                    <div
                      className={`mt-1 font-medium ${
                        row.level === 'forbid'
                          ? 'text-red-800'
                          : row.level === 'approval'
                            ? 'text-amber-900'
                            : 'text-emerald-800'
                      }`}
                    >
                      {row.policy}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: INCIDENT LOG (SEV-1..4) & GO/NO-GO 1,000+ CHECKLIST */}
      {subTab === 'governance' && (
        <div className="space-y-6">
          {/* Incident Records (Phụ lục B) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Nhật ký Sự cố SEV-1 đến SEV-4 (Phụ lục B)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Không để AI tự kết luận sự cố bảo mật đã xong; con người phải xác minh nguyên nhân gốc và phục hồi.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-700 tabular-nums">
                Đang mở: {openIncidentsCount}
              </span>
            </div>

            <form
              onSubmit={handleCreateIncident}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            >
              {incErr && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {incErr}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="inc-sev" className="block text-xs font-medium text-slate-700">
                    Mức độ sự cố
                  </label>
                  <select
                    id="inc-sev"
                    value={incSeverity}
                    onChange={(e) => setIncSeverity(e.target.value as IncidentSeverity)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="SEV-1">SEV-1 Critical (Rò rỉ / Mất dữ liệu)</option>
                    <option value="SEV-2">SEV-2 High (Dịch vụ chính ngừng)</option>
                    <option value="SEV-3">SEV-3 Medium (Lỗi chức năng phụ)</option>
                    <option value="SEV-4">SEV-4 Low (Giao diện / Cải tiến)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inc-sys" className="block text-xs font-medium text-slate-700">
                    Hệ thống ảnh hưởng
                  </label>
                  <input
                    id="inc-sys"
                    type="text"
                    value={incSystems}
                    onChange={(e) => setIncSystems(e.target.value)}
                    placeholder="API Gateway / Thanh toán"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="inc-sum" className="block text-xs font-medium text-slate-700">
                    Tóm tắt sự cố *
                  </label>
                  <input
                    id="inc-sum"
                    type="text"
                    value={incSummary}
                    onChange={(e) => setIncSummary(e.target.value)}
                    placeholder="Lỗi timeout webhook thanh toán"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="inc-act" className="block text-xs font-medium text-slate-700">
                    Hành động cô lập & Khôi phục ngay *
                  </label>
                  <input
                    id="inc-act"
                    type="text"
                    value={incContainment}
                    onChange={(e) => setIncContainment(e.target.value)}
                    placeholder="Tạm dừng rollout, bật retry hàng đợi & đối soát lại"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Ghi nhận sự cố</span>
                </button>
              </div>
            </form>

            <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
              {company.incidents.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  Chưa ghi nhận sự cố vận hành nào.
                </div>
              ) : (
                company.incidents.map((inc) => (
                  <div
                    key={inc.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-900">{inc.id}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-bold ${
                            inc.severity === 'SEV-1' || inc.severity === 'SEV-2'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {inc.severity}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600">{inc.systemsAffected}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{inc.summary}</div>
                      <div className="text-xs text-slate-600">
                        <strong>Cô lập:</strong> {inc.containmentActions}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Trạng thái sự cố ${inc.id}`}
                        value={inc.status}
                        onChange={(e) =>
                          handleUpdateIncidentStatus(
                            inc.id,
                            e.target.value as IncidentRecordItem['status']
                          )
                        }
                        className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                      >
                        <option value="investigating">Đang điều tra</option>
                        <option value="contained">Đã cô lập</option>
                        <option value="resolved">Đã khắc phục</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteIncident(inc.id)}
                        aria-label={`Xóa sự cố ${inc.id}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Go / No-Go 1,000+ Customers Checklist (Section 17) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Checklist Go/No-Go trước khi mở rộng lên 1.000+ khách hàng (Mục 17)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Chỉ đánh dấu Đạt khi đã có bằng chứng thực tế. Nếu còn mục nghiêm trọng chưa đạt, không mở rộng diện rộng.
                </p>
              </div>
              <div className="text-right shrink-0">
                <div className="text-lg font-bold text-slate-900 tabular-nums">
                  {goNoGo.passedCount}/{goNoGo.applicableCount} ({goNoGo.readinessPercent}%)
                </div>
                <div
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    goNoGo.readyFor1000Plus ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {goNoGo.readyFor1000Plus ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>GO — Sẵn sàng scale 1.000+</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>NO-GO — Còn {goNoGo.criticalBlockers.length} mục trọng yếu</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {(Object.keys(GO_NOGO_GROUP_LABELS) as GoNoGoCheckItem['group'][]).map(
                (groupKey) => {
                  const items = company.goNoGoChecks.filter(
                    (c) => c.group === groupKey
                  );
                  return (
                    <div key={groupKey}>
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                        {GO_NOGO_GROUP_LABELS[groupKey]}
                      </h3>
                      <div className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200">
                        {items.map((chk) => (
                          <div
                            key={chk.id}
                            className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="text-xs text-slate-800">
                              <span className="font-mono font-semibold text-slate-500 mr-1.5">
                                {chk.id}
                              </span>
                              <span>{chk.label}</span>
                              {chk.critical && (
                                <span className="ml-2 font-semibold text-red-700">
                                  (Trọng yếu)
                                </span>
                              )}
                            </div>
                            <select
                              aria-label={`Trạng thái ${chk.id}`}
                              value={chk.status}
                              onChange={(e) =>
                                handleUpdateGoNoGo(
                                  chk.id,
                                  e.target.value as GoNoGoStatus
                                )
                              }
                              className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 shrink-0"
                            >
                              <option value="passed">Đạt</option>
                              <option value="not_passed">Chưa đạt</option>
                              <option value="na">Không áp dụng</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </section>
        </div>
      )}

      {/* SUB-TAB 4: 90-DAY ROLLOUT, 6 PROMPTS & WEEKLY OPERATING REVIEW */}
      {subTab === 'playbook' && (
        <div className="space-y-6">
          {/* 90-Day Plan (Section 16) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Kế hoạch triển khai Hệ điều hành trong 90 ngày (Tuần 1–13)
            </h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {company.ninetyDayPlan.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    m.completed
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={m.completed}
                    onChange={() => handleToggleNinetyDay(m.id)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  <div className="text-xs">
                    <div className="font-bold text-blue-700">{m.weekRange}</div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-900">
                      {m.title}
                    </div>
                    <div className="mt-1 text-slate-600">
                      <strong>Đầu ra:</strong> {m.deliverable}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Weekly Operating Review (Appendix C) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Báo cáo Vận hành Tuần tự động tổng hợp (Phụ lục C)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Số liệu được lấy trực tiếp từ sổ thu chi VND, phiếu hỗ trợ, Go/No-Go và hàng đợi phê duyệt hiện tại.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    copyText(weeklyMarkdown, () => {
                      setCopiedWeekly(true);
                      setTimeout(() => setCopiedWeekly(false), 2000);
                    })
                  }
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  {copiedWeekly ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  )}
                  <span>{copiedWeekly ? 'Đã chép báo cáo' : 'Chép Markdown'}</span>
                </button>
                <button
                  type="button"
                  onClick={downloadWeeklyReport}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tải báo cáo .md</span>
                </button>
              </div>
            </div>

            <pre className="mt-4 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-slate-100">
              {weeklyMarkdown}
            </pre>
          </section>

          {/* 6 Standardized Prompts (Section 15) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Bộ 6 Prompt Điều hành Chuẩn (Mục 15)
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {SOP_COMPANY_PROMPTS.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(item.prompt, () => {
                            setCopiedPromptId(item.id);
                            setTimeout(() => setCopiedPromptId(null), 2000);
                          })
                        }
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 shrink-0"
                      >
                        {copiedPromptId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedPromptId === item.id ? 'Đã chép' : 'Chép'}</span>
                      </button>
                    </div>
                    <pre className="mt-2.5 max-h-44 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700">
                      {item.prompt}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Modal Reader for Original /assets/aistudio/SOP_7070bcf8.md */}
      {isDocOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sop-doc-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
        >
          <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 id="sop-doc-modal-title" className="text-base font-bold text-slate-900">
                  SOP – One-Person AI Software Company v1.0 (Tài liệu gốc)
                </h2>
                <p className="text-xs text-slate-500">
                  Nguồn: <code>/assets/aistudio/SOP_7070bcf8.md</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDocOpen(false)}
                aria-label="Đóng tài liệu SOP gốc"
                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {docLoading && (
                <p className="text-sm text-slate-600">Đang tải nội dung tài liệu SOP...</p>
              )}
              {docError && (
                <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {docError}
                </div>
              )}
              {!docLoading && !docError && (
                <pre className="whitespace-pre-wrap font-mono text-xs text-slate-800">
                  {docContent}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
