import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  evaluateReleaseReadiness,
  validateDefectInput,
} from '../domain/sopEngine';
import type {
  DefectItem,
  DefectStatus,
  Severity,
  SopProject,
  TestCaseItem,
  TestLayer,
  TestStatus,
} from '../types/sop';

interface QualitySecurityViewProps {
  project: SopProject;
  onAddTestCase: (tc: TestCaseItem) => void;
  onUpdateTestStatus: (tcId: string, status: TestStatus, actual?: string) => void;
  onDeleteTestCase: (tcId: string) => void;
  onAddDefect: (defect: DefectItem) => void;
  onUpdateDefectStatus: (defectId: string, status: DefectStatus) => void;
  onDeleteDefect: (defectId: string) => void;
  onToggleSecurityCheck: (checkId: string) => void;
}

const TEST_STATUS_LABELS: Record<TestStatus, string> = {
  not_run: 'Chưa chạy',
  passed: 'Đạt (Pass)',
  failed: 'Lỗi (Fail)',
};

const SEVERITY_LABELS: Record<Severity, string> = {
  critical: 'Nghiêm trọng',
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
};

const DEFECT_STATUS_LABELS: Record<DefectStatus, string> = {
  open: 'Đang mở',
  fixing: 'Đang sửa',
  resolved: 'Đã sửa',
  verified: 'Đã regression',
};

export const QualitySecurityView: React.FC<QualitySecurityViewProps> = ({
  project,
  onAddTestCase,
  onUpdateTestStatus,
  onDeleteTestCase,
  onAddDefect,
  onUpdateDefectStatus,
  onDeleteDefect,
  onToggleSecurityCheck,
}) => {
  const [subTab, setSubTab] = useState<'tests' | 'defects' | 'security'>('tests');
  const release = evaluateReleaseReadiness(project);

  // Test Case form
  const [tcTitle, setTcTitle] = useState('');
  const [tcReqId, setTcReqId] = useState(project.requirements[0]?.id ?? 'FR-01');
  const [tcLayer, setTcLayer] = useState<TestLayer>('e2e');
  const [tcSteps, setTcSteps] = useState('');
  const [tcExpected, setTcExpected] = useState('');
  const [tcError, setTcError] = useState<string | null>(null);

  // Defect form
  const [bugTitle, setBugTitle] = useState('');
  const [bugSeverity, setBugSeverity] = useState<Severity>('high');
  const [bugReqId, setBugReqId] = useState(project.requirements[0]?.id ?? 'FR-01');
  const [bugSteps, setBugSteps] = useState('');
  const [bugRootCause, setBugRootCause] = useState('');
  const [bugError, setBugError] = useState<string | null>(null);

  const handleCreateTestCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tcTitle.trim() || !tcExpected.trim()) {
      setTcError('Vui lòng nhập tên Test Case và Kết quả kỳ vọng.');
      return;
    }
    const nextNum = project.testCases.length + 1;
    const id = `TC-${String(nextNum).padStart(2, '0')}`;
    onAddTestCase({
      id,
      requirementId: tcReqId,
      layer: tcLayer,
      title: tcTitle.trim(),
      steps: tcSteps.trim() || '1. Thực hiện thao tác chính.\n2. Kiểm tra kết quả.',
      expected: tcExpected.trim(),
      actual: '',
      status: 'not_run',
    });
    setTcTitle('');
    setTcSteps('');
    setTcExpected('');
    setTcError(null);
  };

  const handleCreateDefect = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateDefectInput({
      title: bugTitle,
      stepsToReproduce: bugSteps,
    });
    if (err) {
      setBugError(err);
      return;
    }
    const nextNum = project.defects.length + 1;
    const id = `BUG-${String(nextNum).padStart(2, '0')}`;
    onAddDefect({
      id,
      title: bugTitle.trim(),
      severity: bugSeverity,
      requirementId: bugReqId,
      stepsToReproduce: bugSteps.trim(),
      rootCause: bugRootCause.trim() || 'Đang điều tra nguyên nhân gốc',
      fixPlan: 'Cần bổ sung phương án sửa và chạy lại regression test.',
      status: 'open',
    });
    setBugTitle('');
    setBugSteps('');
    setBugRootCause('');
    setBugError(null);
  };

  const securityItems = project.securityChecks.filter(
    (s) => s.category === 'security'
  );
  const qualityItems = project.securityChecks.filter(
    (s) => s.category === 'quality'
  );

  return (
    <div className="space-y-6">
      {/* Release Readiness Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              {release.ready ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
              )}
              <h1 className="text-lg font-bold text-slate-900 md:text-xl">
                Cổng 8–9: Kiểm thử, Lỗi & Bảo mật trước Phát hành
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-600 tabular-nums">
              Bao phủ Must: {release.mustCoveredCount}/{release.mustCount} ({release.mustCoveragePercent}%) · Lỗi Nghiêm trọng/Cao mở: {release.openCriticalHighDefects} · Bảo mật: {release.securityPassedCount}/{release.securityTotalCount}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Khu vực kiểm thử và bảo mật"
            className="inline-flex rounded-lg bg-slate-100 p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'tests'}
              onClick={() => setSubTab('tests')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                subTab === 'tests'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Test Cases ({project.testCases.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'defects'}
              onClick={() => setSubTab('defects')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                subTab === 'defects'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Defect Log ({project.defects.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'security'}
              onClick={() => setSubTab('security')}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                subTab === 'security'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Checklist Gate 9
            </button>
          </div>
        </div>
      </section>

      {/* SubTab 1: Test Cases */}
      {subTab === 'tests' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Test Plan & Kiểm thử truy vết theo Yêu cầu
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Chỉ đánh dấu Đạt (Pass) khi đã chạy kiểm tra thực tế và có bằng chứng.
          </p>

          <form
            onSubmit={handleCreateTestCase}
            className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
          >
            {tcError && (
              <div
                role="alert"
                className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {tcError}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="tc-title" className="block text-xs font-medium text-slate-700">
                  Tên kịch bản kiểm thử *
                </label>
                <input
                  id="tc-title"
                  type="text"
                  value={tcTitle}
                  onChange={(e) => setTcTitle(e.target.value)}
                  placeholder="Ví dụ: Kiểm tra tải lại trang không mất dữ liệu"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="tc-req" className="block text-xs font-medium text-slate-700">
                  Truy vết Yêu cầu
                </label>
                <select
                  id="tc-req"
                  value={tcReqId}
                  onChange={(e) => setTcReqId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {project.requirements.length > 0 ? (
                    project.requirements.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id} — {r.title}
                      </option>
                    ))
                  ) : (
                    <option value="FR-01">FR-01 (Mặc định)</option>
                  )}
                </select>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="tc-layer" className="block text-xs font-medium text-slate-700">
                  Lớp kiểm thử
                </label>
                <select
                  id="tc-layer"
                  value={tcLayer}
                  onChange={(e) => setTcLayer(e.target.value as TestLayer)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="unit">Unit Test</option>
                  <option value="integration">Integration Test</option>
                  <option value="e2e">End-to-End (E2E)</option>
                  <option value="regression">Regression Test</option>
                  <option value="security">Security Test</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="tc-expected" className="block text-xs font-medium text-slate-700">
                  Kết quả kỳ vọng *
                </label>
                <input
                  id="tc-expected"
                  type="text"
                  value={tcExpected}
                  onChange={(e) => setTcExpected(e.target.value)}
                  placeholder="Dữ liệu giữ nguyên sau F5 và hiển thị thông báo rõ ràng."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="tc-steps" className="block text-xs font-medium text-slate-700">
                  Các bước thực hiện
                </label>
                <input
                  id="tc-steps"
                  type="text"
                  value={tcSteps}
                  onChange={(e) => setTcSteps(e.target.value)}
                  placeholder="1. Nhập dữ liệu -> 2. Tải lại trình duyệt -> 3. Đối chiếu kết quả"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Thêm Test Case</span>
              </button>
            </div>
          </form>

          {project.testCases.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              Chưa có kịch bản kiểm thử nào. Hãy tạo ít nhất 1 Test Case cho mỗi yêu cầu Must.
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
              {project.testCases.map((tc) => (
                <div
                  key={tc.id}
                  className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {tc.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{tc.requirementId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tc.layer.toUpperCase()}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {tc.title}
                    </div>
                    <div className="text-xs text-slate-600">
                      <strong>Kỳ vọng:</strong> {tc.expected}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Kết quả ${tc.id}`}
                      value={tc.status}
                      onChange={(e) =>
                        onUpdateTestStatus(
                          tc.id,
                          e.target.value as TestStatus,
                          e.target.value === 'passed'
                            ? 'Đã kiểm thử thực tế đạt.'
                            : 'Chưa đạt hoặc đang chờ kiểm tra.'
                        )
                      }
                      className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        tc.status === 'passed'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : tc.status === 'failed'
                            ? 'border-red-200 bg-red-50 text-red-800'
                            : 'border-slate-300 bg-white text-slate-800'
                      }`}
                    >
                      {Object.entries(TEST_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteTestCase(tc.id)}
                      aria-label={`Xóa test case ${tc.id}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SubTab 2: Defect Log */}
      {subTab === 'defects' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Nhật ký Lỗi (Defect Log) & Hồi quy
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Mọi lỗi mức Nghiêm trọng hoặc Cao đang mở sẽ tự động khóa điều kiện Release Gate (Cổng 10).
          </p>

          <form
            onSubmit={handleCreateDefect}
            className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
          >
            {bugError && (
              <div
                role="alert"
                className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {bugError}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="bug-title" className="block text-xs font-medium text-slate-700">
                  Mô tả lỗi *
                </label>
                <input
                  id="bug-title"
                  type="text"
                  value={bugTitle}
                  onChange={(e) => setBugTitle(e.target.value)}
                  placeholder="Ví dụ: Nút xuất CSV bị cắt chữ trên màn hình iPhone SE"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="bug-sev" className="block text-xs font-medium text-slate-700">
                  Mức độ (Severity)
                </label>
                <select
                  id="bug-sev"
                  value={bugSeverity}
                  onChange={(e) => setBugSeverity(e.target.value as Severity)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="critical">Nghiêm trọng (Critical)</option>
                  <option value="high">Cao (High)</option>
                  <option value="medium">Trung bình (Medium)</option>
                  <option value="low">Thấp (Low)</option>
                </select>
              </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="bug-req" className="block text-xs font-medium text-slate-700">
                  Yêu cầu liên quan
                </label>
                <select
                  id="bug-req"
                  value={bugReqId}
                  onChange={(e) => setBugReqId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {project.requirements.length > 0 ? (
                    project.requirements.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.id}
                      </option>
                    ))
                  ) : (
                    <option value="FR-01">FR-01</option>
                  )}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="bug-steps" className="block text-xs font-medium text-slate-700">
                  Các bước tái hiện lỗi *
                </label>
                <input
                  id="bug-steps"
                  type="text"
                  value={bugSteps}
                  onChange={(e) => setBugSteps(e.target.value)}
                  placeholder="1. Mở trang Đóng gói ở chiều rộng 375px -> 2. Quan sát nút..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="bug-root" className="block text-xs font-medium text-slate-700">
                  Nguyên nhân gốc (nếu đã biết)
                </label>
                <input
                  id="bug-root"
                  type="text"
                  value={bugRootCause}
                  onChange={(e) => setBugRootCause(e.target.value)}
                  placeholder="Thiếu flex-wrap trên thanh công cụ di động"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Ghi nhận lỗi</span>
              </button>
            </div>
          </form>

          {project.defects.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              Chưa có lỗi nào được ghi nhận trong Defect Log.
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
              {project.defects.map((bug) => (
                <div
                  key={bug.id}
                  className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        {bug.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          bug.severity === 'critical' || bug.severity === 'high'
                            ? 'text-red-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {SEVERITY_LABELS[bug.severity]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{bug.requirementId}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {bug.title}
                    </div>
                    <div className="text-xs text-slate-600">
                      <strong>Tái hiện:</strong> {bug.stepsToReproduce} ·{' '}
                      <strong>Nguyên nhân:</strong> {bug.rootCause}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={`Trạng thái ${bug.id}`}
                      value={bug.status}
                      onChange={(e) =>
                        onUpdateDefectStatus(
                          bug.id,
                          e.target.value as DefectStatus
                        )
                      }
                      className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                    >
                      {Object.entries(DEFECT_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteDefect(bug.id)}
                      aria-label={`Xóa lỗi ${bug.id}`}
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SubTab 3: Gate 9 Security & Quality Checklists */}
      {subTab === 'security' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-700" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">
                Security & Privacy Checklist (12 mục chuẩn)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Lưu ý: AI review chỉ là lớp hỗ trợ kiểm tra; không thay thế chuyên gia bảo mật cho hệ thống rủi ro cao.
            </p>
            <div className="mt-4 space-y-2">
              {securityItems.map((item) => (
                <label
                  key={item.id}
                  className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm text-slate-800 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleSecurityCheck(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {item.id}
                    </span>{' '}
                    <span>{item.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <h2 className="text-base font-bold text-slate-900">
              Quality & UX Checklist (7 mục chuẩn)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Đảm bảo ứng dụng không có chức năng giả, có đầy đủ trạng thái loading/empty/error và chạy tốt trên thiết bị mục tiêu.
            </p>
            <div className="mt-4 space-y-2">
              {qualityItems.map((item) => (
                <label
                  key={item.id}
                  className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm text-slate-800 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleSecurityCheck(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {item.id}
                    </span>{' '}
                    <span>{item.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
