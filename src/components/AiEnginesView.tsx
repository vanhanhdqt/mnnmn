import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Cpu,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  buildEngineContextPack,
  calculateOperationSummary,
  calculateUnitEconomics,
  evaluateProductBuilderStages,
  formatVnd,
} from '../domain/aiEngines';
import type {
  BusinessBuilderState,
  CompetitorItem,
  CustomerSupportTicket,
  ImprovementItem,
  OperationLedgerEntry,
  SopProject,
} from '../types/sop';

export type AiEngineId = 'product' | 'business' | 'growth';

interface AiEnginesViewProps {
  project: SopProject;
  onOpenGate: (gateId: number) => void;
  onUpdateBusiness: (patch: Partial<BusinessBuilderState>) => void;
  onAddCompetitor: (comp: CompetitorItem) => void;
  onDeleteCompetitor: (id: string) => void;
  onAddTicket: (ticket: CustomerSupportTicket) => void;
  onUpdateTicketStatus: (
    id: string,
    status: CustomerSupportTicket['status']
  ) => void;
  onDeleteTicket: (id: string) => void;
  onAddLedgerEntry: (entry: OperationLedgerEntry) => void;
  onDeleteLedgerEntry: (id: string) => void;
  onAddImprovement: (item: ImprovementItem) => void;
  onUpdateImprovementStatus: (
    id: string,
    status: ImprovementItem['status']
  ) => void;
  onDeleteImprovement: (id: string) => void;
}

const REVENUE_MODEL_LABELS: Record<
  BusinessBuilderState['revenueModel'],
  string
> = {
  subscription: 'Thuê bao tháng (SaaS)',
  one_time: 'Trả một lần (License)',
  freemium: 'Miễn phí + Nâng cấp Pro',
  commission: 'Hoa hồng theo giao dịch',
};

export const AiEnginesView: React.FC<AiEnginesViewProps> = ({
  project,
  onOpenGate,
  onUpdateBusiness,
  onAddCompetitor,
  onDeleteCompetitor,
  onAddTicket,
  onUpdateTicketStatus,
  onDeleteTicket,
  onAddLedgerEntry,
  onDeleteLedgerEntry,
  onAddImprovement,
  onUpdateImprovementStatus,
  onDeleteImprovement,
}) => {
  const [activeEngine, setActiveEngine] = useState<AiEngineId>('product');

  // Shared AI Copilot state per active engine
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  // Competitor form
  const [compName, setCompName] = useState('');
  const [compPrice, setCompPrice] = useState('');
  const [compStrength, setCompStrength] = useState('');
  const [compGap, setCompGap] = useState('');
  const [compErr, setCompErr] = useState<string | null>(null);

  // Ticket form
  const [tickCustomer, setTickCustomer] = useState('');
  const [tickChannel, setTickChannel] =
    useState<CustomerSupportTicket['channel']>('Zalo');
  const [tickTopic, setTickTopic] = useState('');
  const [tickCsat, setTickCsat] = useState('5');
  const [tickErr, setTickErr] = useState<string | null>(null);

  // Ledger form
  const [ledKind, setLedKind] = useState<'revenue' | 'cost'>('revenue');
  const [ledCategory, setLedCategory] = useState('');
  const [ledAmount, setLedAmount] = useState('');
  const [ledNote, setLedNote] = useState('');
  const [ledErr, setLedErr] = useState<string | null>(null);

  // Improvement form
  const [impTitle, setImpTitle] = useState('');
  const [impSource, setImpSource] = useState('');
  const [impImpact, setImpImpact] =
    useState<ImprovementItem['impact']>('high');
  const [impErr, setImpErr] = useState<string | null>(null);

  const productStages = evaluateProductBuilderStages(project);
  const econ = calculateUnitEconomics(project.business);
  const opsSummary = calculateOperationSummary(project.operations);

  const handleEngineSwitch = (next: AiEngineId) => {
    setActiveEngine(next);
    setAiError(null);
    setAiResponse(null);
  };

  const handleRunEngineAi = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiResponse(null);
    const titleMap: Record<AiEngineId, string> = {
      product: 'Bộ máy 1: AI Product Builder (Ý tưởng, Kiến trúc, Coding, Testing, Security, Deployment)',
      business: 'Bộ máy 2: AI Business Builder (Thị trường, Đối thủ, Khách hàng, Định giá, Doanh thu)',
      growth: 'Bộ máy 3: AI Growth & Operation (Khách hàng, Hỗ trợ, Doanh thu, Chi phí, Chất lượng, Cải tiến)',
    };
    try {
      const res = await fetch('/api/sop/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gateTitle: titleMap[activeEngine],
          taskMode: 'Phân tích chuyên sâu theo bộ máy và đề xuất hành động cụ thể',
          contextPack: buildEngineContextPack(project, activeEngine),
          userNotes:
            aiQuestion.trim() ||
            'Đánh giá điểm nghẽn hiện tại và đề xuất 3 hành động ưu tiên tiếp theo dựa trên số liệu thực tế.',
        }),
      });
      const data = (await res.json()) as { suggestion?: string; error?: string };
      if (!res.ok || !data.suggestion) {
        setAiError(
          data.error ||
            'Không thể kết nối dịch vụ AI. Bạn vẫn có thể sử dụng toàn bộ công cụ tính toán và quản trị tại chỗ.'
        );
      } else {
        setAiResponse(data.suggestion);
      }
    } catch {
      setAiError(
        'Không thể kết nối máy chủ /api/sop/assist. Các phép tính và dữ liệu bộ máy vẫn chạy hoàn toàn ngoại tuyến.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleCreateCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim() || !compGap.trim()) {
      setCompErr('Vui lòng nhập Tên đối thủ và Khoảng trống thị trường.');
      return;
    }
    const price = Number(compPrice || 0);
    if (Number.isNaN(price) || price < 0) {
      setCompErr('Giá đối thủ phải là số >= 0 VND.');
      return;
    }
    onAddCompetitor({
      id: `CMP-${Date.now()}`,
      name: compName.trim(),
      priceVnd: Math.round(price),
      strength: compStrength.trim() || 'Chưa ghi chú',
      weaknessGap: compGap.trim(),
    });
    setCompName('');
    setCompPrice('');
    setCompStrength('');
    setCompGap('');
    setCompErr(null);
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tickCustomer.trim() || !tickTopic.trim()) {
      setTickErr('Vui lòng nhập Tên khách hàng và Nội dung hỗ trợ / phản hồi.');
      return;
    }
    onAddTicket({
      id: `SUP-${String(project.operations.tickets.length + 1).padStart(2, '0')}`,
      customerName: tickCustomer.trim(),
      channel: tickChannel,
      topic: tickTopic.trim(),
      status: 'new',
      satisfaction: Number(tickCsat) || 5,
      createdAt: new Date().toISOString(),
    });
    setTickCustomer('');
    setTickTopic('');
    setTickErr(null);
  };

  const handleCreateLedger = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(ledAmount);
    if (!ledCategory.trim() || Number.isNaN(amount) || amount <= 0) {
      setLedErr('Vui lòng nhập Hạng mục và Số tiền > 0 VND.');
      return;
    }
    onAddLedgerEntry({
      id: `LED-${String(project.operations.ledger.length + 1).padStart(2, '0')}`,
      kind: ledKind,
      category: ledCategory.trim(),
      amountVnd: Math.round(amount),
      note: ledNote.trim() || 'Ghi nhận vận hành',
      dateIso: new Date().toISOString().slice(0, 10),
    });
    setLedCategory('');
    setLedAmount('');
    setLedNote('');
    setLedErr(null);
  };

  const handleCreateImprovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!impTitle.trim()) {
      setImpErr('Vui lòng nhập Nội dung cải tiến sản phẩm.');
      return;
    }
    onAddImprovement({
      id: `IMP-${String(project.operations.improvements.length + 1).padStart(2, '0')}`,
      title: impTitle.trim(),
      source: impSource.trim() || 'Phản hồi vận hành',
      impact: impImpact,
      status: 'backlog',
    });
    setImpTitle('');
    setImpSource('');
    setImpErr(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & 3-Engine Selector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
              Hệ thống AI 3 Bộ máy: Sản phẩm · Kinh doanh · Tăng trưởng & Vận hành
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Vận hành đồng bộ từ xây dựng kỹ thuật đến mô hình doanh thu VND và chăm sóc khách hàng thực tế cho dự án{' '}
              <strong>{project.name}</strong>.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Chọn bộ máy AI"
          className="mt-5 grid gap-3 md:grid-cols-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeEngine === 'product'}
            onClick={() => handleEngineSwitch('product')}
            className={`flex min-h-[56px] items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
              activeEngine === 'product'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Cpu
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                activeEngine === 'product' ? 'text-sky-400' : 'text-blue-700'
              }`}
              aria-hidden="true"
            />
            <div>
              <div className="text-sm font-bold">1. AI Product Builder</div>
              <div
                className={`mt-0.5 text-xs ${
                  activeEngine === 'product' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Ý tưởng, kiến trúc, coding, testing, security & deployment
              </div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeEngine === 'business'}
            onClick={() => handleEngineSwitch('business')}
            className={`flex min-h-[56px] items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
              activeEngine === 'business'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Briefcase
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                activeEngine === 'business' ? 'text-sky-400' : 'text-blue-700'
              }`}
              aria-hidden="true"
            />
            <div>
              <div className="text-sm font-bold">2. AI Business Builder</div>
              <div
                className={`mt-0.5 text-xs ${
                  activeEngine === 'business' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Thị trường, đối thủ, khách hàng, định giá & mô hình doanh thu
              </div>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeEngine === 'growth'}
            onClick={() => handleEngineSwitch('growth')}
            className={`flex min-h-[56px] items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
              activeEngine === 'growth'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100'
            }`}
          >
            <TrendingUp
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                activeEngine === 'growth' ? 'text-sky-400' : 'text-blue-700'
              }`}
              aria-hidden="true"
            />
            <div>
              <div className="text-sm font-bold">3. AI Growth & Operation</div>
              <div
                className={`mt-0.5 text-xs ${
                  activeEngine === 'growth' ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                Khách hàng, hỗ trợ, doanh thu, chi phí, chất lượng & cải tiến
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* ENGINE 1: AI PRODUCT BUILDER */}
      {activeEngine === 'product' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Bộ máy 1: Chuỗi thực thi AI Product Builder (6 chặng kỹ thuật)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Đồng bộ trực tiếp với tiến độ 12 Cổng SOP, PRD, Task Build, Kiểm thử và Bảo mật Gate 9.
              </p>
            </div>
            <div className="text-xs font-semibold text-blue-700 tabular-nums">
              {productStages.filter((s) => s.completed).length}/6 chặng đạt chuẩn
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {productStages.map((stage) => (
              <div
                key={stage.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {stage.title}
                    </h3>
                    {stage.completed ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="text-[11px] font-semibold text-amber-700 whitespace-nowrap">
                        Đang làm
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{stage.detail}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenGate(stage.gateId)}
                  className="mt-4 inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
                >
                  <span>Mở Cổng {stage.gateId}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ENGINE 2: AI BUSINESS BUILDER */}
      {activeEngine === 'business' && (
        <div className="space-y-6">
          {/* Market & Customer Positioning */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Nghiên cứu thị trường & Xác định khách hàng mục tiêu
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="biz-segment" className="block text-xs font-medium text-slate-700">
                  Khách hàng mục tiêu (ICP)
                </label>
                <textarea
                  id="biz-segment"
                  rows={2}
                  value={project.business.targetSegment}
                  onChange={(e) =>
                    onUpdateBusiness({ targetSegment: e.target.value })
                  }
                  placeholder="Ví dụ: Chủ cửa hàng bán lẻ / hộ kinh doanh 1-5 người tại đô thị..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="biz-pain" className="block text-xs font-medium text-slate-700">
                  Nỗi đau cốt lõi & Lý do trả tiền
                </label>
                <textarea
                  id="biz-pain"
                  rows={2}
                  value={project.business.customerPain}
                  onChange={(e) =>
                    onUpdateBusiness({ customerPain: e.target.value })
                  }
                  placeholder="Khách hàng đang mất thời gian hoặc tiền bạc ở bước nào?"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="biz-market" className="block text-xs font-medium text-slate-700">
                  Quy mô thị trường (TAM / SAM / SOM)
                </label>
                <input
                  id="biz-market"
                  type="text"
                  value={project.business.marketSizeNote}
                  onChange={(e) =>
                    onUpdateBusiness({ marketSizeNote: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="biz-usp" className="block text-xs font-medium text-slate-700">
                  Lợi thế khác biệt (USP)
                </label>
                <input
                  id="biz-usp"
                  type="text"
                  value={project.business.uniqueValueProp}
                  onChange={(e) =>
                    onUpdateBusiness({ uniqueValueProp: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </section>

          {/* Pricing & Revenue Unit Economics (VND) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Định giá & Mô hình Doanh thu (Tính toán chuẩn VND)
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Tính toán biên lợi nhuận, điểm hòa vốn và thời gian hoàn vốn CAC bằng công thức xác định.
                </p>
              </div>
              <span
                className={`text-xs font-semibold ${
                  econ.viable ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {econ.viable ? 'Mô hình có lãi dương' : 'Cần điều chỉnh giá hoặc chi phí'}
              </span>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="biz-model" className="block text-xs font-medium text-slate-700">
                  Mô hình thu phí
                </label>
                <select
                  id="biz-model"
                  value={project.business.revenueModel}
                  onChange={(e) =>
                    onUpdateBusiness({
                      revenueModel: e.target.value as BusinessBuilderState['revenueModel'],
                    })
                  }
                  className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {Object.entries(REVENUE_MODEL_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="biz-price" className="block text-xs font-medium text-slate-700">
                  Giá bán / khách / tháng (VND)
                </label>
                <input
                  id="biz-price"
                  type="number"
                  min={0}
                  step={1000}
                  value={project.business.pricePerCustomerVnd}
                  onChange={(e) =>
                    onUpdateBusiness({
                      pricePerCustomerVnd: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="biz-var" className="block text-xs font-medium text-slate-700">
                  Chi phí biến đổi / khách (VND)
                </label>
                <input
                  id="biz-var"
                  type="number"
                  min={0}
                  step={1000}
                  value={project.business.variableCostPerCustomerVnd}
                  onChange={(e) =>
                    onUpdateBusiness({
                      variableCostPerCustomerVnd: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="biz-fixed" className="block text-xs font-medium text-slate-700">
                  Chi phí cố định / tháng (VND)
                </label>
                <input
                  id="biz-fixed"
                  type="number"
                  min={0}
                  step={100000}
                  value={project.business.fixedCostMonthlyVnd}
                  onChange={(e) =>
                    onUpdateBusiness({
                      fixedCostMonthlyVnd: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="biz-cac" className="block text-xs font-medium text-slate-700">
                  Chi phí tìm 1 khách - CAC (VND)
                </label>
                <input
                  id="biz-cac"
                  type="number"
                  min={0}
                  step={10000}
                  value={project.business.cacVnd}
                  onChange={(e) =>
                    onUpdateBusiness({ cacVnd: Number(e.target.value) || 0 })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="biz-cust" className="block text-xs font-medium text-slate-700">
                  Số khách trả phí mục tiêu
                </label>
                <input
                  id="biz-cust"
                  type="number"
                  min={0}
                  value={project.business.targetCustomers}
                  onChange={(e) =>
                    onUpdateBusiness({
                      targetCustomers: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums"
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 lg:grid-cols-4">
              <div>
                <div className="text-xs text-slate-500">Lãi gộp / khách</div>
                <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {formatVnd(econ.grossProfitPerCustomerVnd)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  Biên lãi gộp: {econ.grossMarginPercent}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Điểm hòa vốn tháng</div>
                <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {econ.breakEvenCustomers !== null
                    ? `${econ.breakEvenCustomers} khách`
                    : 'Không hòa vốn'}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  Hoàn vốn CAC:{' '}
                  {econ.cacPaybackMonths !== null
                    ? `${econ.cacPaybackMonths} tháng`
                    : 'N/A'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Doanh thu tháng dự kiến</div>
                <div className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                  {formatVnd(econ.monthlyRevenueVnd)}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  Tổng chi: {formatVnd(econ.monthlyTotalCostVnd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Lợi nhuận ròng dự kiến</div>
                <div
                  className={`mt-1 text-lg font-bold tabular-nums ${
                    econ.monthlyNetProfitVnd >= 0
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }`}
                >
                  {formatVnd(econ.monthlyNetProfitVnd)}
                </div>
                <div className="text-xs text-slate-500">Theo số khách mục tiêu</div>
              </div>
            </div>
          </section>

          {/* Competitor Analysis */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Phân tích đối thủ cạnh tranh
            </h2>
            <form
              onSubmit={handleCreateCompetitor}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              {compErr && (
                <div
                  role="alert"
                  className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  {compErr}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="comp-name" className="block text-xs font-medium text-slate-700">
                    Tên đối thủ *
                  </label>
                  <input
                    id="comp-name"
                    type="text"
                    value={compName}
                    onChange={(e) => setCompName(e.target.value)}
                    placeholder="Phần mềm POS X"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="comp-price" className="block text-xs font-medium text-slate-700">
                    Giá bán/tháng (VND)
                  </label>
                  <input
                    id="comp-price"
                    type="number"
                    min={0}
                    value={compPrice}
                    onChange={(e) => setCompPrice(e.target.value)}
                    placeholder="199000"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="comp-strength" className="block text-xs font-medium text-slate-700">
                    Điểm mạnh
                  </label>
                  <input
                    id="comp-strength"
                    type="text"
                    value={compStrength}
                    onChange={(e) => setCompStrength(e.target.value)}
                    placeholder="Thương hiệu lâu năm"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="comp-gap" className="block text-xs font-medium text-slate-700">
                    Điểm yếu / Khoảng trống *
                  </label>
                  <input
                    id="comp-gap"
                    type="text"
                    value={compGap}
                    onChange={(e) => setCompGap(e.target.value)}
                    placeholder="Không chạy được khi mất mạng"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm đối thủ</span>
                </button>
              </div>
            </form>

            {project.business.competitors.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                Chưa có dữ liệu đối thủ. Thêm tối thiểu 2 đối thủ để định vị giá và lợi thế cạnh tranh.
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {project.business.competitors.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {c.name} ·{' '}
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          {formatVnd(c.priceVnd)}/tháng
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        <strong>Mạnh:</strong> {c.strength} ·{' '}
                        <strong>Khoảng trống khai thác:</strong> {c.weaknessGap}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCompetitor(c.id)}
                      aria-label={`Xóa đối thủ ${c.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700 self-end sm:self-center"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ENGINE 3: AI GROWTH & OPERATION */}
      {activeEngine === 'growth' && (
        <div className="space-y-6">
          {/* Operation KPI Summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Tổng quan Vận hành, Doanh thu, Chi phí & Chất lượng phục vụ
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div>
                <div className="text-xs text-slate-500">Doanh thu thực tế</div>
                <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {formatVnd(opsSummary.totalRevenueVnd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Chi phí vận hành</div>
                <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {formatVnd(opsSummary.totalCostVnd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Lợi nhuận ròng thực tế</div>
                <div
                  className={`mt-1 text-xl font-bold tabular-nums ${
                    opsSummary.netProfitVnd >= 0
                      ? 'text-emerald-700'
                      : 'text-red-700'
                  }`}
                >
                  {formatVnd(opsSummary.netProfitVnd)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Hỗ trợ & CSAT</div>
                <div className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                  {opsSummary.avgCsat !== null ? `${opsSummary.avgCsat}/5` : 'Chưa có'}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  Đang mở: {opsSummary.openTicketsCount} phiếu
                </div>
              </div>
            </div>
          </section>

          {/* Customer & Support Tickets */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Quản lý Khách hàng & Hỗ trợ (CRM / Tickets)
            </h2>
            <form
              onSubmit={handleCreateTicket}
              className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              {tickErr && (
                <div
                  role="alert"
                  className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  {tickErr}
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="tick-cust" className="block text-xs font-medium text-slate-700">
                    Tên khách hàng *
                  </label>
                  <input
                    id="tick-cust"
                    type="text"
                    value={tickCustomer}
                    onChange={(e) => setTickCustomer(e.target.value)}
                    placeholder="Cửa hàng Minh Tâm"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="tick-chan" className="block text-xs font-medium text-slate-700">
                    Kênh tiếp nhận
                  </label>
                  <select
                    id="tick-chan"
                    value={tickChannel}
                    onChange={(e) =>
                      setTickChannel(
                        e.target.value as CustomerSupportTicket['channel']
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="Zalo">Zalo</option>
                    <option value="Facebook">Facebook</option>
                    <option value="In-App">Trong ứng dụng</option>
                    <option value="Hotline">Hotline</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="tick-topic" className="block text-xs font-medium text-slate-700">
                    Nội dung yêu cầu / Phản hồi *
                  </label>
                  <input
                    id="tick-topic"
                    type="text"
                    value={tickTopic}
                    onChange={(e) => setTickTopic(e.target.value)}
                    placeholder="Cần hướng dẫn cài đặt trên Android"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="tick-csat" className="block text-xs font-medium text-slate-700">
                    Mức hài lòng (1–5)
                  </label>
                  <select
                    id="tick-csat"
                    value={tickCsat}
                    onChange={(e) => setTickCsat(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="5">5 / 5 (Rất hài lòng)</option>
                    <option value="4">4 / 5 (Hài lòng)</option>
                    <option value="3">3 / 5 (Bình thường)</option>
                    <option value="2">2 / 5 (Cần cải thiện)</option>
                    <option value="1">1 / 5 (Không hài lòng)</option>
                  </select>
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Thêm phiếu hỗ trợ</span>
                </button>
              </div>
            </form>

            {project.operations.tickets.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                Chưa có phiếu hỗ trợ khách hàng nào.
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {project.operations.tickets.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        <span className="font-mono font-semibold text-slate-900">
                          {t.id}
                        </span>{' '}
                        · {t.channel} · CSAT {t.satisfaction}/5
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        {t.customerName}
                      </div>
                      <div className="text-xs text-slate-600">{t.topic}</div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Trạng thái phiếu ${t.id}`}
                        value={t.status}
                        onChange={(e) =>
                          onUpdateTicketStatus(
                            t.id,
                            e.target.value as CustomerSupportTicket['status']
                          )
                        }
                        className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                      >
                        <option value="new">Mới tiếp nhận</option>
                        <option value="supporting">Đang xử lý</option>
                        <option value="resolved">Đã giải quyết</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onDeleteTicket(t.id)}
                        aria-label={`Xóa phiếu ${t.id}`}
                        className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Revenue & Cost Ledger + Improvement Backlog */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-base font-bold text-slate-900">
                Theo dõi Doanh thu & Chi phí thực tế (VND)
              </h2>
              <form
                onSubmit={handleCreateLedger}
                className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                {ledErr && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    {ledErr}
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="led-kind" className="block text-xs font-medium text-slate-700">
                      Loại khoản mục
                    </label>
                    <select
                      id="led-kind"
                      value={ledKind}
                      onChange={(e) =>
                        setLedKind(e.target.value as 'revenue' | 'cost')
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="revenue">Doanh thu (+)</option>
                      <option value="cost">Chi phí vận hành (-)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="led-amount" className="block text-xs font-medium text-slate-700">
                      Số tiền (VND) *
                    </label>
                    <input
                      id="led-amount"
                      type="number"
                      min={1}
                      value={ledAmount}
                      onChange={(e) => setLedAmount(e.target.value)}
                      placeholder="1500000"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="led-cat" className="block text-xs font-medium text-slate-700">
                      Hạng mục *
                    </label>
                    <input
                      id="led-cat"
                      type="text"
                      value={ledCategory}
                      onChange={(e) => setLedCategory(e.target.value)}
                      placeholder="Thuê bao gói Pro / Chi phí Server"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Ghi sổ</span>
                  </button>
                </div>
              </form>

              <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {project.operations.ledger.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Chưa có giao dịch doanh thu hoặc chi phí nào.
                  </div>
                ) : (
                  project.operations.ledger.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 p-3.5 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">
                          {item.category}
                        </div>
                        <div className="text-xs text-slate-500">
                          {item.dateIso} · {item.note}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums ${
                            item.kind === 'revenue'
                              ? 'text-emerald-700'
                              : 'text-red-700'
                          }`}
                        >
                          {item.kind === 'revenue' ? '+' : '-'}
                          {formatVnd(item.amountVnd)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteLedgerEntry(item.id)}
                          aria-label={`Xóa khoản ${item.id}`}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Product Improvement Backlog */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-base font-bold text-slate-900">
                Chất lượng & Cải tiến sản phẩm liên tục
              </h2>
              <form
                onSubmit={handleCreateImprovement}
                className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                {impErr && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
                  >
                    {impErr}
                  </div>
                )}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="imp-title" className="block text-xs font-medium text-slate-700">
                      Hạng mục cải tiến *
                    </label>
                    <input
                      id="imp-title"
                      type="text"
                      value={impTitle}
                      onChange={(e) => setImpTitle(e.target.value)}
                      placeholder="Thêm xuất báo cáo tuần"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="imp-impact" className="block text-xs font-medium text-slate-700">
                      Tác động
                    </label>
                    <select
                      id="imp-impact"
                      value={impImpact}
                      onChange={(e) =>
                        setImpImpact(e.target.value as ImprovementItem['impact'])
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="high">Cao (Tăng giữ chân/doanh thu)</option>
                      <option value="medium">Trung bình</option>
                      <option value="low">Thấp</option>
                    </select>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="imp-src" className="block text-xs font-medium text-slate-700">
                      Nguồn phát sinh (Ticket / Gate)
                    </label>
                    <input
                      id="imp-src"
                      type="text"
                      value={impSource}
                      onChange={(e) => setImpSource(e.target.value)}
                      placeholder="SUP-02 hoặc Phản hồi khách hàng"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Thêm cải tiến</span>
                  </button>
                </div>
              </form>

              <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200">
                {project.operations.improvements.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Chưa có hạng mục cải tiến nào.
                  </div>
                ) : (
                  project.operations.improvements.map((imp) => (
                    <div
                      key={imp.id}
                      className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="text-xs text-slate-500">
                          <span className="font-mono font-semibold text-slate-900">
                            {imp.id}
                          </span>{' '}
                          · {imp.source}
                        </div>
                        <div className="text-sm font-medium text-slate-900">
                          {imp.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Trạng thái ${imp.id}`}
                          value={imp.status}
                          onChange={(e) =>
                            onUpdateImprovementStatus(
                              imp.id,
                              e.target.value as ImprovementItem['status']
                            )
                          }
                          className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900"
                        >
                          <option value="backlog">Chờ làm</option>
                          <option value="in_progress">Đang cải tiến</option>
                          <option value="shipped">Đã phát hành</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => onDeleteImprovement(imp.id)}
                          aria-label={`Xóa cải tiến ${imp.id}`}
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
          </div>
        </div>
      )}

      {/* Shared AI Reasoning Advisor Panel for the Active Engine */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="engine-ai-question"
              className="block text-xs font-semibold text-slate-800"
            >
              Cố vấn AI cho bộ máy{' '}
              {activeEngine === 'product'
                ? 'AI Product Builder'
                : activeEngine === 'business'
                  ? 'AI Business Builder'
                  : 'AI Growth & Operation'}{' '}
              (Con người kiểm duyệt trước khi áp dụng)
            </label>
            <input
              id="engine-ai-question"
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder={
                activeEngine === 'product'
                  ? 'Ví dụ: Đánh giá rủi ro kiến trúc và lỗ hổng bảo mật cần xử lý trước khi đóng gói...'
                  : activeEngine === 'business'
                    ? 'Ví dụ: Đề xuất gói giá phù hợp hơn cho hộ kinh doanh và điểm yếu của đối thủ...'
                    : 'Ví dụ: Phân tích chi phí nào đang cao và ưu tiên cải tiến nào giữ chân khách hàng...'
              }
              className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <button
            type="button"
            onClick={handleRunEngineAi}
            disabled={aiLoading}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-blue-700 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{aiLoading ? 'Đang phân tích...' : 'Phân tích bằng AI'}</span>
          </button>
        </div>

        {aiError && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
          >
            {aiError}
          </div>
        )}

        {aiResponse && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/30 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-blue-900">
                Đề xuất từ AI (Chỉ mang tính tham khảo — Con người quyết định)
              </span>
              <button
                type="button"
                onClick={() => setAiResponse(null)}
                className="text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Đóng
              </button>
            </div>
            <pre className="mt-2.5 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-800">
              {aiResponse}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
};
