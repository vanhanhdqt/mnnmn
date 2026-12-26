import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { GATE_DEFINITIONS } from '../domain/sopCatalog';
import {
  GATE_STATUS_META,
  buildScopedContextPack,
  evaluateGateTransition,
  isGateCompleted,
} from '../domain/sopEngine';
import type { GateState, GateStatus, SopProject } from '../types/sop';

interface GatesWorkspaceViewProps {
  project: SopProject;
  selectedGateId: number;
  onSelectGate: (gateId: number) => void;
  onUpdateGate: (gateId: number, patch: Partial<GateState>) => void;
}

const STATUS_OPTIONS: { value: GateStatus; label: string }[] = [
  { value: 'not_started', label: 'Chưa bắt đầu' },
  { value: 'in_progress', label: 'Đang thực hiện' },
  { value: 'blocked', label: 'Đang bị chặn' },
  { value: 'review', label: 'Chờ duyệt' },
  { value: 'passed', label: 'Đã đạt' },
  { value: 'risk_accepted', label: 'Chấp nhận rủi ro' },
];

export const GatesWorkspaceView: React.FC<GatesWorkspaceViewProps> = ({
  project,
  selectedGateId,
  onSelectGate,
  onUpdateGate,
}) => {
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [copiedType, setCopiedType] = useState<'prompt' | 'context' | null>(null);
  const [transitionError, setTransitionError] = useState<string | null>(null);
  const [aiNotes, setAiNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDraft, setAiDraft] = useState<string | null>(null);

  const gateDef =
    GATE_DEFINITIONS.find((d) => d.id === selectedGateId) ?? GATE_DEFINITIONS[0];
  const gateState =
    project.gates.find((g) => g.gateId === selectedGateId) ?? project.gates[0];

  const transitionCheck = useMemo(
    () => evaluateGateTransition(project, selectedGateId),
    [project, selectedGateId]
  );

  const contextPack = useMemo(
    () => buildScopedContextPack(project, selectedGateId, selectedTaskId || undefined),
    [project, selectedGateId, selectedTaskId]
  );

  const handleCopy = async (text: string, type: 'prompt' | 'context') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleStatusChange = (nextStatus: GateStatus) => {
    setTransitionError(null);
    if (nextStatus === 'passed' && !transitionCheck.allowed) {
      setTransitionError(
        `Không thể chuyển sang "Đã đạt": ${transitionCheck.blockers.join(' ')}`
      );
      return;
    }
    onUpdateGate(selectedGateId, { status: nextStatus });
  };

  const handleToggleChecklist = (itemId: string) => {
    const updated = gateState.checklist.map((item) =>
      item.id === itemId ? { ...item, checked: !item.checked } : item
    );
    onUpdateGate(selectedGateId, { checklist: updated });
  };

  const handleRunAiAssist = async () => {
    setAiLoading(true);
    setAiError(null);
    setAiDraft(null);
    try {
      const response = await fetch('/api/sop/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gateTitle: `${gateDef.code} — ${gateDef.title}`,
          taskMode: `Soạn thảo & rà soát tài liệu ${gateDef.deliverableFile}`,
          contextPack: contextPack.markdown,
          userNotes: aiNotes,
        }),
      });
      const data = (await response.json()) as {
        suggestion?: string;
        error?: string;
      };
      if (!response.ok || !data.suggestion) {
        setAiError(
          data.error ||
            'Không thể kết nối dịch vụ AI. Bạn có thể sao chép Context Pack bên dưới để dùng ngoại tuyến.'
        );
      } else {
        setAiDraft(data.suggestion);
      }
    } catch {
      setAiError(
        'Mất kết nối tới máy chủ /api/sop/assist. Chức năng soạn thảo thủ công và sao chép Context Pack vẫn hoạt động bình thường.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiDraft = () => {
    if (!aiDraft) return;
    const separator = gateState.documentContent.trim() ? '\n\n---\n\n' : '';
    onUpdateGate(selectedGateId, {
      documentContent: `${gateState.documentContent.trim()}${separator}${aiDraft}`,
    });
    setAiDraft(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
      {/* Mobile Compact Gate Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
        <label
          htmlFor="mobile-gate-picker"
          className="block text-xs font-semibold text-slate-600"
        >
          Chọn Cổng SOP đang làm việc
        </label>
        <select
          id="mobile-gate-picker"
          value={selectedGateId}
          onChange={(e) => {
            setTransitionError(null);
            setAiDraft(null);
            setAiError(null);
            onSelectGate(Number(e.target.value));
          }}
          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
        >
          {GATE_DEFINITIONS.map((def) => {
            const st = project.gates.find((g) => g.gateId === def.id);
            const label = st ? GATE_STATUS_META[st.status].label : 'Chưa bắt đầu';
            return (
              <option key={def.id} value={def.id}>
                {def.code}. {def.shortTitle} ({label})
              </option>
            );
          })}
        </select>
      </div>

      {/* Desktop Gate Selector Sidebar */}
      <aside className="hidden lg:block rounded-2xl border border-slate-200 bg-white p-3 lg:h-fit lg:sticky lg:top-20">
        <div className="px-2 py-1.5 text-xs font-semibold text-slate-500">
          Danh sách 12 Cổng SOP
        </div>
        <div className="mt-1 grid grid-cols-1 gap-1">
          {GATE_DEFINITIONS.map((def) => {
            const st = project.gates.find((g) => g.gateId === def.id);
            const active = def.id === selectedGateId;
            const done = st ? isGateCompleted(st.status) : false;

            return (
              <button
                key={def.id}
                type="button"
                onClick={() => {
                  setTransitionError(null);
                  setAiDraft(null);
                  setAiError(null);
                  onSelectGate(def.id);
                }}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    {def.code}. {def.shortTitle}
                  </div>
                  <div
                    className={`text-[11px] truncate ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {st ? GATE_STATUS_META[st.status].label : 'Chưa bắt đầu'}
                  </div>
                </div>
                {done && (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-emerald-400' : 'text-emerald-600'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Gate Detail Area */}
      <div className="space-y-6">
        {/* Header & Gate Transition Controls */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{gateDef.code}</span>
                <span aria-hidden="true">·</span>
                <span>{gateDef.weekRef}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{gateDef.deliverableFile}</span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
                {gateDef.title}
              </h1>
              <p className="text-sm text-slate-600">{gateDef.goal}</p>
            </div>

            <div className="flex flex-col gap-1.5 shrink-0 md:w-52">
              <label
                htmlFor="gate-status-select"
                className="text-xs font-medium text-slate-600"
              >
                Trạng thái cổng
              </label>
              <select
                id="gate-status-select"
                value={gateState.status}
                onChange={(e) => handleStatusChange(e.target.value as GateStatus)}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {transitionError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{transitionError}</span>
            </div>
          )}

          {!transitionCheck.allowed && !transitionError && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <strong>Ràng buộc chuyển cổng SOP:</strong>{' '}
                {transitionCheck.blockers.join(' ')}
              </div>
            </div>
          )}

          {/* Steps & Gate Check */}
          <div className="mt-6 grid gap-6 border-t border-slate-200 pt-5 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Các bước thực hiện chuẩn
              </h2>
              <ol className="mt-2.5 space-y-2 text-sm text-slate-700">
                {gateDef.steps.map((step, i) => (
                  <li key={step} className="flex gap-2">
                    <span className="font-semibold text-slate-500 tabular-nums">
                      {i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Tiêu chí Gate Check
                </h2>
                <span className="text-xs font-semibold text-blue-700 tabular-nums">
                  {transitionCheck.checklistPercent}% hoàn thành
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                {gateState.checklist.map((item) => (
                  <label
                    key={item.id}
                    className="flex min-h-[40px] cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-2.5 text-sm text-slate-800 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => handleToggleChecklist(item.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Deliverable Document Editor */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Tài liệu đầu ra: <span className="font-mono text-sm">{gateDef.deliverableFile}</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Tự động lưu cục bộ theo thời gian thực và được đóng gói vào file ZIP khi xuất hồ sơ.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Phụ trách: {gateState.owner}</span>
            </div>
          </div>

          <textarea
            aria-label={`Nội dung tài liệu ${gateDef.deliverableFile}`}
            rows={12}
            value={gateState.documentContent}
            onChange={(e) =>
              onUpdateGate(selectedGateId, { documentContent: e.target.value })
            }
            className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50/50 p-4 font-mono text-sm text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="gate-owner-input"
                className="block text-xs font-medium text-slate-700"
              >
                Người duyệt / Phụ trách cổng
              </label>
              <input
                id="gate-owner-input"
                type="text"
                value={gateState.owner}
                onChange={(e) =>
                  onUpdateGate(selectedGateId, { owner: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="gate-decision-input"
                className="block text-xs font-medium text-slate-700"
              >
                Ghi chú quyết định / Chấp nhận rủi ro
              </label>
              <input
                id="gate-decision-input"
                type="text"
                value={gateState.decisionNote}
                onChange={(e) =>
                  onUpdateGate(selectedGateId, { decisionNote: e.target.value })
                }
                placeholder="Ví dụ: Đã đối chiếu phỏng vấn 5 khách hàng mẫu"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Prompt Mẫu & Scoped Context Pack + Optional Human-Reviewed AI Draft */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Prompt mẫu & Context Pack bảo mật (Mục 7 SOP)
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Tự động đóng gói đúng ngữ cảnh cần thiết và lọc bỏ API key / mật khẩu trước khi gửi AI.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(gateDef.promptTemplate, 'prompt')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                {copiedType === 'prompt' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                )}
                <span>{copiedType === 'prompt' ? 'Đã chép Prompt' : 'Chép Prompt mẫu'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleCopy(contextPack.markdown, 'context')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                {copiedType === 'context' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {copiedType === 'context' ? 'Đã chép Context Pack' : 'Chép Context Pack'}
                </span>
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
            <strong>Prompt mẫu của {gateDef.code}:</strong> {gateDef.promptTemplate}
          </div>

          {project.tasks.length > 0 && (
            <div className="mt-4">
              <label
                htmlFor="context-task-select"
                className="block text-xs font-medium text-slate-700"
              >
                Đính kèm Task cụ thể vào Context Pack (tùy chọn)
              </label>
              <select
                id="context-task-select"
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="mt-1.5 min-h-[40px] w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Không gắn task riêng (chỉ ngữ cảnh cổng)</option>
                {project.tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} — {t.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500 tabular-nums">
            <span>Ước lượng: ~{contextPack.estimatedTokens} tokens</span>
            <span aria-hidden="true">·</span>
            <span>
              Đã tự động ẩn bí mật nhạy cảm: {contextPack.redactedCount} vị trí
            </span>
          </div>

          {/* Optional AI Draft with Human Review */}
          <div className="mt-5 border-t border-slate-200 pt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="ai-notes-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Yêu cầu AI phân tích / gợi ý bản nháp dựa trên Context Pack (Con người giữ quyền duyệt)
                </label>
                <input
                  id="ai-notes-input"
                  type="text"
                  value={aiNotes}
                  onChange={(e) => setAiNotes(e.target.value)}
                  placeholder="Ví dụ: Liệt kê 3 rủi ro lớn nhất và tiêu chí nghiệm thu còn thiếu..."
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleRunAiAssist}
                disabled={aiLoading}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-blue-700 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{aiLoading ? 'Đang phân tích...' : 'Gợi ý bản nháp AI'}</span>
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

            {aiDraft && (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-900">
                    Bản nháp đề xuất từ AI (Cần Product Owner rà soát trước khi ghi nhận)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAiDraft(null)}
                      className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Bỏ qua
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyAiDraft}
                      className="min-h-[36px] rounded-lg bg-blue-700 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Chèn vào tài liệu cổng
                    </button>
                  </div>
                </div>
                <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs text-slate-800">
                  {aiDraft}
                </pre>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
