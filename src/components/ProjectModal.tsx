import React, { useState } from 'react';
import { FolderPlus, Upload, X } from 'lucide-react';
import { createBlankProject } from '../domain/sopCatalog';
import { parseImportedProjectJson } from '../utils/packager';
import type { SopProject, TargetPlatform } from '../types/sop';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: SopProject[];
  activeProjectId: string;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (project: SopProject) => void;
}

const PLATFORM_OPTIONS: { id: TargetPlatform; label: string }[] = [
  { id: 'web', label: 'Web (HTTPS)' },
  { id: 'local', label: 'Local Offline' },
  { id: 'ios', label: 'iPhone (iOS)' },
  { id: 'android', label: 'Android' },
];

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
}) => {
  const [name, setName] = useState('');
  const [summary, setSummary] = useState('');
  const [owner, setOwner] = useState('');
  const [platforms, setPlatforms] = useState<TargetPlatform[]>([
    'web',
    'local',
    'ios',
    'android',
  ]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const togglePlatform = (p: TargetPlatform) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập Tên dự án trước khi tạo.');
      return;
    }
    if (!summary.trim()) {
      setErrorMsg('Vui lòng mô tả ngắn vấn đề hoặc mục tiêu của dự án.');
      return;
    }
    if (platforms.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 nền tảng mục tiêu.');
      return;
    }
    const created = createBlankProject({
      name,
      summary,
      owner,
      targetPlatforms: platforms,
    });
    onCreateProject(created);
    setName('');
    setSummary('');
    setOwner('');
    setErrorMsg(null);
    onClose();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = parseImportedProjectJson(text);
    if (res.error || !res.project) {
      setErrorMsg(res.error || 'Không thể nhập tệp dự án.');
      return;
    }
    onCreateProject(res.project);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="project-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Quản lý Dự án SOP
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chuyển đổi dự án đang làm, tạo dự án mới từ Gate 0 hoặc khôi phục từ tệp sao lưu JSON.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại dự án"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Dự án đã lưu trên máy ({projects.length})
          </h3>
          <div className="mt-2.5 divide-y divide-slate-200 rounded-xl border border-slate-200">
            {projects.map((p) => {
              const isSelected = p.id === activeProjectId;
              return (
                <div
                  key={p.id}
                  className="flex flex-col gap-2 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {p.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Phụ trách: {p.owner} · Phiên bản {p.packaging.version}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(p.id);
                      onClose();
                    }}
                    className={`min-h-[40px] rounded-lg px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    {isSelected ? 'Đang mở' : 'Mở dự án'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 border-t border-slate-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <FolderPlus className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <span>Khởi tạo dự án mới (bắt đầu từ Gate 0)</span>
            </h3>
            <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Upload className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Nhập file JSON</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="sr-only"
              />
            </label>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {errorMsg}
            </div>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-project-name"
                className="block text-xs font-medium text-slate-700"
              >
                Tên ứng dụng / Dự án *
              </label>
              <input
                id="new-project-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Quản lý Lịch hẹn Phòng khám"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="new-project-owner"
                className="block text-xs font-medium text-slate-700"
              >
                Người chịu trách nhiệm (Product Owner)
              </label>
              <input
                id="new-project-owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Ví dụ: Nguyễn Văn An"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="new-project-summary"
              className="block text-xs font-medium text-slate-700"
            >
              Ý tưởng ban đầu & vấn đề cần giải quyết *
            </label>
            <textarea
              id="new-project-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Mô tả ngắn gọn người dùng mục tiêu, bối cảnh và kết quả mong muốn..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="mt-4">
            <span className="block text-xs font-medium text-slate-700">
              Nền tảng đóng gói mục tiêu
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((opt) => {
                const active = platforms.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => togglePlatform(opt.id)}
                    className={`min-h-[40px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Tạo dự án mới
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
