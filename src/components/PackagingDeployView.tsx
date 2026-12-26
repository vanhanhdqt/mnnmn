import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileArchive,
  Globe,
  HardDrive,
  Smartphone,
  Upload,
} from 'lucide-react';
import {
  evaluatePlatformReadiness,
  evaluateReleaseReadiness,
} from '../domain/sopEngine';
import {
  buildProjectZipContents,
  downloadProjectAsZip,
  downloadProjectJson,
  parseImportedProjectJson,
} from '../utils/packager';
import type { PlatformPackageConfig, SopProject } from '../types/sop';
import { PWAInstallButton } from './PWAInstallControls';

interface PackagingDeployViewProps {
  project: SopProject;
  onUpdatePackaging: (patch: Partial<PlatformPackageConfig>) => void;
  onImportProject: (project: SopProject) => void;
}

export const PackagingDeployView: React.FC<PackagingDeployViewProps> = ({
  project,
  onUpdatePackaging,
  onImportProject,
}) => {
  const [isZipping, setIsZipping] = useState(false);
  const [selectedConfigFile, setSelectedConfigFile] = useState<string>(
    'deploy/DEPLOYMENT_GUIDE.md'
  );
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const release = evaluateReleaseReadiness(project);
  const platforms = evaluatePlatformReadiness(project);
  const generatedFiles = buildProjectZipContents(project);
  const previewFiles = [
    'deploy/DEPLOYMENT_GUIDE.md',
    'deploy/manifest.webmanifest',
    'deploy/capacitor.config.ts',
    'deploy/local-start.sh',
    'deploy/local-start.bat',
  ];

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      await downloadProjectAsZip(project);
    } finally {
      setIsZipping(false);
    }
  };

  const handleCopyConfig = async () => {
    const content = generatedFiles[selectedConfigFile] || '';
    try {
      await navigator.clipboard.writeText(content);
      setCopiedConfig(true);
      setTimeout(() => setCopiedConfig(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleRestoreJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = parseImportedProjectJson(text);
    if (res.error || !res.project) {
      setImportFeedback({
        type: 'err',
        text: res.error || 'Không thể khôi phục tệp sao lưu.',
      });
      return;
    }
    onImportProject(res.project);
    setImportFeedback({
      type: 'ok',
      text: `Đã khôi phục thành công dự án "${res.project.name}".`,
    });
  };

  const platformIcons = {
    web: Globe,
    local: HardDrive,
    ios: Smartphone,
    android: Smartphone,
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Action: Self-Packaging & Multi-platform Install */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-1.5">
            <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
              Cổng 10: Đóng gói & Chạy Đa nền tảng (Web · Local · iPhone · Android)
            </h1>
            <p className="text-sm text-slate-600">
              Xuất trọn bộ hồ sơ SOP (12 cổng, PRD, Test Plan, Defect Log, ADR, CHANGELOG) kèm tệp cấu hình đóng gói thực chiến cho Web, máy Local, iPhone (iOS) và Android.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap"
            >
              <FileArchive className="h-4 w-4" aria-hidden="true" />
              <span>{isZipping ? 'Đang tạo gói ZIP...' : 'Tải trọn bộ gói ZIP'}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          {platforms.map((item) => {
            const Icon = platformIcons[item.platform];
            return (
              <div
                key={item.platform}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-slate-700" aria-hidden="true" />
                    <span className="text-sm font-semibold text-slate-900">
                      {item.label}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      item.ready ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {item.ready ? 'Đạt' : 'Chưa đạt'}
                  </span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                  {item.checks.map((chk) => (
                    <li key={chk.label} className="flex items-start gap-1.5">
                      <span
                        className={
                          chk.ok
                            ? 'text-emerald-600 font-bold'
                            : 'text-amber-600 font-bold'
                        }
                        aria-hidden="true"
                      >
                        {chk.ok ? '✓' : '!'}
                      </span>
                      <span>{chk.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Packaging Configuration & Local Backup */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Cấu hình định danh đóng gói (Manifest & Capacitor)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Thông số này được sinh trực tiếp vào <code>manifest.webmanifest</code>, <code>capacitor.config.ts</code> và kịch bản chạy Local.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pkg-appname" className="block text-xs font-medium text-slate-700">
                Tên ứng dụng hiển thị
              </label>
              <input
                id="pkg-appname"
                type="text"
                value={project.packaging.appName}
                onChange={(e) => onUpdatePackaging({ appName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="pkg-shortname" className="block text-xs font-medium text-slate-700">
                Tên ngắn màn hình chính (≤ 12 ký tự)
              </label>
              <input
                id="pkg-shortname"
                type="text"
                maxLength={20}
                value={project.packaging.shortName}
                onChange={(e) => onUpdatePackaging({ shortName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
              {project.packaging.shortName.trim().length > 12 && (
                <p className="mt-1 text-xs text-amber-700">
                  Nên giữ ≤ 12 ký tự để không bị cắt chữ trên iPhone/Android.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="pkg-appid" className="block text-xs font-medium text-slate-700">
                Bundle / Package ID (iOS & Android)
              </label>
              <input
                id="pkg-appid"
                type="text"
                value={project.packaging.appId}
                onChange={(e) => onUpdatePackaging({ appId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="pkg-version" className="block text-xs font-medium text-slate-700">
                Phiên bản phát hành
              </label>
              <input
                id="pkg-version"
                type="text"
                value={project.packaging.version}
                onChange={(e) => onUpdatePackaging({ version: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pkg-port" className="block text-xs font-medium text-slate-700">
                Cổng chạy Local (Port)
              </label>
              <input
                id="pkg-port"
                type="number"
                min={1024}
                max={65535}
                value={project.packaging.localPort}
                onChange={(e) =>
                  onUpdatePackaging({ localPort: Number(e.target.value) || 3000 })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pkg-rollback" className="block text-xs font-medium text-slate-700">
                Phiên bản Rollback an toàn
              </label>
              <input
                id="pkg-rollback"
                type="text"
                value={project.packaging.rollbackVersion}
                onChange={(e) =>
                  onUpdatePackaging({ rollbackVersion: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs text-slate-900"
              />
            </div>
          </div>

          <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm text-slate-800">
            <input
              type="checkbox"
              checked={project.packaging.offlineEnabled}
              onChange={(e) =>
                onUpdatePackaging({ offlineEnabled: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>Kích hoạt chế độ Offline-First (Service Worker + Lưu cục bộ)</span>
          </label>
        </section>

        {/* Backup / Restore & Release Gate Status */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Sao lưu dữ liệu Local & Trạng thái Release Gate
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Bảo vệ toàn bộ dữ liệu dự án theo nguyên tắc Data Integrity: xuất JSON dự phòng hoặc khôi phục sang máy tính, iPhone, Android khác.
          </p>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Kết luận Release Gate
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  release.ready ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {release.ready && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                {release.ready ? 'ĐẠT CHUẨN PHÁT HÀNH' : 'CHƯA ĐỦ ĐIỀU KIỆN'}
              </span>
            </div>
            {release.blockers.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-amber-900">
                {release.blockers.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-emerald-800">
                Mọi yêu cầu Must đã có test đạt, không còn lỗi Critical/High mở và đã có phiên bản Rollback dự phòng.
              </p>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadProjectJson(project)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              <Download className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Xuất sao lưu JSON</span>
            </button>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              <Upload className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Khôi phục từ JSON</span>
              <input
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreJson}
                className="sr-only"
              />
            </label>
          </div>

          {importFeedback && (
            <div
              role="status"
              className={`mt-4 rounded-lg border px-3.5 py-2.5 text-xs ${
                importFeedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {importFeedback.text}
            </div>
          )}

          <div className="mt-5 border-t border-slate-200 pt-4 text-xs text-slate-600 space-y-1.5">
            <div className="font-semibold text-slate-800">
              Hướng dẫn cài đặt nhanh ứng dụng này lên thiết bị của bạn:
            </div>
            <p>
              <strong>Web & Local:</strong> Chạy <code>npm run build && npm start</code> để dùng trên cổng 3000 kể cả không có Internet.
            </p>
            <p>
              <strong>iPhone (Safari):</strong> Chọn biểu tượng Chia sẻ -&gt; <em>Thêm vào Màn hình chính</em>.
            </p>
            <p>
              <strong>Android (Chrome):</strong> Nhấn nút <em>Cài đặt ứng dụng</em> ở trên hoặc menu Chrome -&gt; <em>Cài đặt</em>.
            </p>
          </div>
        </section>
      </div>

      {/* Live Generated Deployment Files Inspector */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Xem trước tệp cấu hình đóng gói tự động sinh ra
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Tất cả các tệp này nằm sẵn trong thư mục <code>deploy/</code> khi bạn bấm Tải trọn bộ gói ZIP.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyConfig}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copiedConfig ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
            )}
            <span>{copiedConfig ? 'Đã chép nội dung' : 'Chép tệp đang xem'}</span>
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {previewFiles.map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => setSelectedConfigFile(file)}
              className={`min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-xs whitespace-nowrap transition-colors ${
                selectedConfigFile === file
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {file}
            </button>
          ))}
        </div>

        <pre className="mt-4 max-h-80 overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-slate-100">
          {generatedFiles[selectedConfigFile]}
        </pre>
      </section>
    </div>
  );
};
