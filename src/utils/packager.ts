import JSZip from 'jszip';
import {
  calculateOperationSummary,
  calculateUnitEconomics,
  formatVnd,
} from '../domain/aiEngines';
import {
  buildWeeklyOperatingReviewMarkdown,
  createEmptyCompanySopState,
  evaluateGoNoGoReadiness,
} from '../domain/onePersonCompany';
import {
  GATE_DEFINITIONS,
  createEmptyBusinessState,
  createEmptyOperationState,
} from '../domain/sopCatalog';
import { GATE_STATUS_META, evaluateReleaseReadiness } from '../domain/sopEngine';
import type { SopProject } from '../types/sop';

export function buildProjectZipContents(project: SopProject): Record<string, string> {
  const files: Record<string, string> = {};
  const release = evaluateReleaseReadiness(project);
  const biz = project.business ?? createEmptyBusinessState();
  const ops = project.operations ?? createEmptyOperationState();
  const econ = calculateUnitEconomics(biz);
  const opsSummary = calculateOperationSummary(ops);

  files['README.md'] = project.readmeContent;
  files['CHANGELOG.md'] = project.changelogContent;
  files['ADR/ADR-001.md'] = project.adrContent;

  for (const def of GATE_DEFINITIONS) {
    const gate = project.gates.find((g) => g.gateId === def.id);
    if (!gate) continue;
    const statusLabel = GATE_STATUS_META[gate.status].label;
    const checklistMd = gate.checklist
      .map((c) => `- [${c.checked ? 'x' : ' '}] ${c.label}`)
      .join('\n');

    files[def.deliverableFile] = [
      gate.documentContent.trim(),
      '',
      '---',
      `**Trạng thái cổng:** ${statusLabel}`,
      `**Phụ trách:** ${gate.owner}`,
      `**Quyết định:** ${gate.decisionNote || 'Chưa ghi chú'}`,
      '',
      '## Gate Check',
      checklistMd,
    ].join('\n');
  }

  files['docs/business_model.md'] = [
    `# AI Business Builder — ${project.name}`,
    '',
    `- Phân khúc khách hàng: ${biz.targetSegment || 'Chưa xác định'}`,
    `- Nỗi đau cốt lõi: ${biz.customerPain || 'Chưa xác định'}`,
    `- Quy mô thị trường: ${biz.marketSizeNote || 'Chưa xác định'}`,
    `- Lợi thế khác biệt (USP): ${biz.uniqueValueProp || 'Chưa xác định'}`,
    '',
    '## Mô hình Doanh thu & Unit Economics (VND)',
    `- Mô hình: ${biz.revenueModel}`,
    `- Giá bán / khách / tháng: ${formatVnd(biz.pricePerCustomerVnd)}`,
    `- Chi phí biến đổi / khách: ${formatVnd(biz.variableCostPerCustomerVnd)}`,
    `- Chi phí cố định tháng: ${formatVnd(biz.fixedCostMonthlyVnd)}`,
    `- Lãi gộp / khách: ${formatVnd(econ.grossProfitPerCustomerVnd)} (${econ.grossMarginPercent}%)`,
    `- Điểm hòa vốn: ${econ.breakEvenCustomers !== null ? `${econ.breakEvenCustomers} khách` : 'Không khả thi'}`,
    `- Dự kiến ${biz.targetCustomers} khách -> Doanh thu: ${formatVnd(econ.monthlyRevenueVnd)} | Lợi nhuận ròng: ${formatVnd(econ.monthlyNetProfitVnd)}`,
    '',
    '## Đối thủ cạnh tranh',
    ...(biz.competitors.length > 0
      ? biz.competitors.map(
          (c) =>
            `- **${c.name}** (${formatVnd(c.priceVnd)}): Điểm mạnh: ${c.strength} · Khoảng trống: ${c.weaknessGap}`
        )
      : ['- Chưa có dữ liệu đối thủ.']),
  ].join('\n');

  files['docs/growth_operations.md'] = [
    `# AI Growth & Operation — ${project.name}`,
    '',
    '## Tổng hợp Tài chính & Hỗ trợ',
    `- Tổng thu thực tế: ${formatVnd(opsSummary.totalRevenueVnd)}`,
    `- Tổng chi thực tế: ${formatVnd(opsSummary.totalCostVnd)}`,
    `- Lợi nhuận ròng: ${formatVnd(opsSummary.netProfitVnd)}`,
    `- Phiếu hỗ trợ đang mở: ${opsSummary.openTicketsCount}`,
    `- CSAT trung bình: ${opsSummary.avgCsat ?? 'Chưa có'}/5`,
    '',
    '## Yêu cầu hỗ trợ khách hàng',
    ...(ops.tickets.length > 0
      ? ops.tickets.map(
          (t) => `- [${t.id}] ${t.customerName} (${t.channel}): ${t.topic} [${t.status}]`
        )
      : ['- Chưa có phiếu hỗ trợ.']),
    '',
    '## Backlog Cải tiến sản phẩm',
    ...(ops.improvements.length > 0
      ? ops.improvements.map(
          (i) => `- [${i.id}] (${i.impact.toUpperCase()}) ${i.title} [${i.status}]`
        )
      : ['- Chưa có hạng mục cải tiến.']),
  ].join('\n');

  const company = project.companySop ?? createEmptyCompanySopState();
  const goNoGo = evaluateGoNoGoReadiness(company.goNoGoChecks);
  files['docs/weekly_operating_review.md'] = buildWeeklyOperatingReviewMarkdown({
    ...project,
    companySop: company,
  });

  files['docs/go_no_go_1000.md'] = [
    `# Checklist Go/No-Go Mở rộng 1.000+ Khách hàng — ${project.name}`,
    '',
    `- Mức độ sẵn sàng: ${goNoGo.readinessPercent}% (${goNoGo.passedCount}/${goNoGo.applicableCount} mục)`,
    `- Kết luận: ${goNoGo.readyFor1000Plus ? 'ĐỦ ĐIỀU KIỆN MỞ RỘNG' : 'CHƯA ĐỦ ĐIỀU KIỆN'}`,
    '',
    ...company.goNoGoChecks.map(
      (c) => `- [${c.status === 'passed' ? 'x' : ' '}] (${c.status.toUpperCase()}) ${c.label}${c.evidence ? ` — ${c.evidence}` : ''}`
    ),
  ].join('\n');

  files['docs/approval_incident_log.md'] = [
    `# Nhật ký Phê duyệt & Sự cố — ${project.name}`,
    '',
    '## Hàng đợi Phê duyệt Founder (Approval Queue)',
    ...(company.approvals.length > 0
      ? company.approvals.map(
          (a) => `- [${a.id}] (${a.riskLevel.toUpperCase()}) ${a.action} | Agent: ${a.requestingAgent} | Quyết định: ${a.decision}`
        )
      : ['- Không có yêu cầu phê duyệt nào.']),
    '',
    '## Nhật ký Sự cố (Incident Records)',
    ...(company.incidents.length > 0
      ? company.incidents.map(
          (inc) => `- [${inc.id}] (${inc.severity}) ${inc.summary} | Trạng thái: ${inc.status} | Chủ trì: ${inc.owner}`
        )
      : ['- Chưa ghi nhận sự cố nào.']),
  ].join('\n');

  // Requirements CSV (UTF-8 with BOM for Vietnamese Excel compatibility)
  const reqCsvHeader = 'ID,Loại,Tiêu đề,MoSCoW,Tiêu chí nghiệm thu,Đã làm rõ';
  const reqCsvRows = project.requirements.map((r) =>
    [
      r.id,
      r.type,
      `"${r.title.replace(/"/g, '""')}"`,
      r.moscow.toUpperCase(),
      `"${r.acceptanceCriteria.replace(/"/g, '""')}"`,
      r.clarified ? 'Đã rõ' : 'Cần làm rõ',
    ].join(',')
  );
  files['docs/requirements.csv'] = '\uFEFF' + [reqCsvHeader, ...reqCsvRows].join('\n');

  // Test plan & cases & defect log
  files['tests/test_plan.md'] = [
    `# Test Plan — ${project.name}`,
    '',
    `- Tỉ lệ bao phủ yêu cầu Must: ${release.mustCoveragePercent}% (${release.mustCoveredCount}/${release.mustCount})`,
    `- Lỗi Critical/High đang mở: ${release.openCriticalHighDefects}`,
    `- Điều kiện Release Gate: ${release.ready ? 'ĐẠT' : 'CHƯA ĐẠT'}`,
  ].join('\n');

  files['tests/test_cases.md'] =
    project.testCases.length > 0
      ? project.testCases
          .map(
            (tc) =>
              `## ${tc.id} — ${tc.title}\n- Requirement: ${tc.requirementId}\n- Layer: ${tc.layer}\n- Trạng thái: ${tc.status.toUpperCase()}\n- Các bước:\n${tc.steps}\n- Kỳ vọng: ${tc.expected}\n- Thực tế: ${tc.actual || 'Chưa chạy'}`
          )
          .join('\n\n')
      : '# Test Cases\nChưa có test case nào.';

  files['tests/defect_log.md'] =
    project.defects.length > 0
      ? project.defects
          .map(
            (d) =>
              `## ${d.id} — ${d.title}\n- Mức độ: ${d.severity.toUpperCase()}\n- Requirement: ${d.requirementId}\n- Trạng thái: ${d.status}\n- Tái hiện:\n${d.stepsToReproduce}\n- Nguyên nhân gốc: ${d.rootCause}\n- Phương án sửa: ${d.fixPlan}`
          )
          .join('\n\n')
      : '# Defect Log\nChưa ghi nhận lỗi nào.';

  // Multi-platform Deployment Configs (Web, Local, iPhone iOS, Android)
  const pkg = project.packaging;

  files['deploy/manifest.webmanifest'] = JSON.stringify(
    {
      id: '/',
      name: pkg.appName,
      short_name: pkg.shortName.slice(0, 12),
      description: project.summary,
      start_url: '/',
      scope: '/',
      display: 'standalone',
      theme_color: '#0F172A',
      background_color: '#F8FAFC',
      lang: 'vi',
      icons: [
        { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2
  );

  files['deploy/capacitor.config.ts'] = `import type { CapacitorConfig } from '@capacitor/cli';

// Cấu hình đóng gói ứng dụng Web -> iPhone (iOS Xcode) & Android (APK/AAB)
const config: CapacitorConfig = {
  appId: '${pkg.appId}',
  appName: '${pkg.appName.replace(/'/g, "\\'")}',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
`;

  files['deploy/local-start.sh'] = `#!/usr/bin/env bash
set -euo pipefail
echo "Khởi động ${pkg.appName} ở chế độ Local trên cổng ${pkg.localPort}..."
npm install
npm run build
PORT=${pkg.localPort} NODE_ENV=production npm start
`;

  files['deploy/local-start.bat'] = `@echo off
echo Khoi dong ${pkg.appName} o che do Local tren cong ${pkg.localPort}...
call npm install
call npm run build
set PORT=${pkg.localPort}
set NODE_ENV=production
call npm start
`;

  files['deploy/DEPLOYMENT_GUIDE.md'] = `# Hướng dẫn Đóng gói & Triển khai Đa nền tảng — ${pkg.appName} (v${pkg.version})

## 1. Web & Cloud (HTTPS)
1. Chạy kiểm tra: \`npm run lint && npm run build\`
2. Triển khai thư mục \`dist/\` hoặc chạy \`NODE_ENV=production npm start\` trên cổng ${pkg.localPort}.
3. Rollback nhanh về bản: \`${pkg.rollbackVersion}\` nếu Smoke Test thất bại.

## 2. Local (Chạy máy cá nhân / Offline)
- Trên macOS / Linux: chạy \`bash deploy/local-start.sh\`
- Trên Windows: chạy \`deploy\\local-start.bat\`
- Dữ liệu làm việc được lưu cục bộ và có thể sao lưu/khôi phục bằng file JSON.

## 3. iPhone / iPad (iOS)
- **Cách 1 (Không cần App Store - Cài ngay qua Safari):** Mở URL HTTPS trên Safari -> Nút Chia sẻ -> **Thêm vào Màn hình chính (Add to Home Screen)**.
- **Cách 2 (Đóng gói IPA lên App Store với Capacitor):**
  \`\`\`bash
  npm install @capacitor/core @capacitor/cli @capacitor/ios
  cp deploy/capacitor.config.ts .
  npm run build
  npx cap add ios && npx cap sync ios && npx cap open ios
  \`\`\`

## 4. Android
- **Cách 1 (Cài đặt PWA trực tiếp qua Chrome):** Nhấn nút **Cài đặt ứng dụng** trong giao diện hoặc menu Chrome -> Cài đặt ứng dụng.
- **Cách 2 (Đóng gói APK / AAB với Capacitor):**
  \`\`\`bash
  npm install @capacitor/core @capacitor/cli @capacitor/android
  cp deploy/capacitor.config.ts .
  npm run build
  npx cap add android && npx cap sync android && npx cap open android
  \`\`\`
`;

  files['sop-project-backup.json'] = JSON.stringify(project, null, 2);

  return files;
}

export async function downloadProjectAsZip(project: SopProject): Promise<void> {
  const zip = new JSZip();
  const files = buildProjectZipContents(project);

  for (const [filePath, content] of Object.entries(files)) {
    zip.file(filePath, content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const safeSlug = project.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'sop-project';

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeSlug}-v${project.packaging.version}-sop-package.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadProjectJson(project: SopProject): void {
  const json = JSON.stringify(project, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${project.id}-backup.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseImportedProjectJson(rawText: string): {
  project?: SopProject;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<SopProject>;
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Tệp JSON không phải là một đối tượng dự án hợp lệ.' };
    }
    if (!parsed.name || !Array.isArray(parsed.gates) || parsed.gates.length !== 12) {
      return {
        error: 'Cấu trúc hồ sơ không đúng chuẩn SOP 12 Cổng (thiếu tên hoặc danh sách 12 cổng).',
      };
    }
    return {
      project: {
        ...(parsed as SopProject),
        id: parsed.id || `proj-import-${Date.now()}`,
        business: parsed.business ?? createEmptyBusinessState(),
        operations: parsed.operations ?? createEmptyOperationState(),
        companySop: parsed.companySop ?? createEmptyCompanySopState(),
        updatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { error: 'Không thể đọc tệp JSON. Vui lòng kiểm tra định dạng UTF-8 hợp lệ.' };
  }
}
