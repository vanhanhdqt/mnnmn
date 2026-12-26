import { GATE_DEFINITIONS } from './sopCatalog';
import type {
  BuildTaskItem,
  ContextPackResult,
  DefectItem,
  GateStatus,
  GateTransitionResult,
  PlatformReadinessItem,
  ReleaseReadinessResult,
  RequirementItem,
  SopProject,
} from '../types/sop';

export const GATE_STATUS_META: Record<
  GateStatus,
  { label: string; badgeClass: string }
> = {
  not_started: {
    label: 'Chưa bắt đầu',
    badgeClass: 'text-slate-600 bg-slate-100 border-slate-200',
  },
  in_progress: {
    label: 'Đang thực hiện',
    badgeClass: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  blocked: {
    label: 'Đang bị chặn',
    badgeClass: 'text-red-700 bg-red-50 border-red-200',
  },
  review: {
    label: 'Chờ duyệt',
    badgeClass: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  passed: {
    label: 'Đã đạt',
    badgeClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  risk_accepted: {
    label: 'Chấp nhận rủi ro',
    badgeClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
};

export function formatVietnamDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Không xác định';
  }
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}`;
}

export function isGateCompleted(status: GateStatus): boolean {
  return status === 'passed' || status === 'risk_accepted';
}

export function evaluateGateTransition(
  project: SopProject,
  targetGateId: number
): GateTransitionResult {
  const gate = project.gates.find((g) => g.gateId === targetGateId);
  if (!gate) {
    return {
      allowed: false,
      blockers: ['Không tìm thấy cổng SOP yêu cầu.'],
      warnings: [],
      checklistPercent: 0,
    };
  }

  const totalItems = gate.checklist.length;
  const checkedItems = gate.checklist.filter((c) => c.checked).length;
  const checklistPercent =
    totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 100;

  const blockers: string[] = [];
  const warnings: string[] = [];

  if (targetGateId > 0) {
    const prevGate = project.gates.find((g) => g.gateId === targetGateId - 1);
    const prevDef = GATE_DEFINITIONS.find((d) => d.id === targetGateId - 1);
    if (prevGate && !isGateCompleted(prevGate.status)) {
      blockers.push(
        `Cổng trước (${prevDef?.code ?? `Gate ${targetGateId - 1}`}) chưa ở trạng thái Đã đạt hoặc Chấp nhận rủi ro.`
      );
    }
  }

  if (gate.documentContent.trim().length < 30) {
    blockers.push('Tài liệu đầu ra của cổng đang quá ngắn hoặc chưa có nội dung thực chất.');
  }

  if (checkedItems < totalItems) {
    warnings.push(
      `Còn ${totalItems - checkedItems}/${totalItems} tiêu chí kiểm tra cổng chưa được đánh dấu.`
    );
  }

  if (targetGateId === 2 && project.requirements.length === 0) {
    warnings.push('Chưa có yêu cầu FR/NFR nào trong danh sách PRD.');
  }

  if (targetGateId === 5 && project.tasks.length === 0) {
    warnings.push('Chưa chia task nhỏ nào trong Backlog.');
  }

  if (targetGateId === 10) {
    const release = evaluateReleaseReadiness(project);
    if (!release.ready) {
      blockers.push(...release.blockers);
    }
  }

  return {
    allowed: blockers.length === 0,
    blockers,
    warnings,
    checklistPercent,
  };
}

export function evaluateReleaseReadiness(project: SopProject): ReleaseReadinessResult {
  const blockers: string[] = [];
  const warnings: string[] = [];

  const mustReqs = project.requirements.filter((r) => r.moscow === 'must');
  const mustCoveredCount = mustReqs.filter((req) =>
    project.testCases.some(
      (tc) => tc.requirementId === req.id && tc.status === 'passed'
    )
  ).length;

  const mustCoveragePercent =
    mustReqs.length > 0
      ? Math.round((mustCoveredCount / mustReqs.length) * 100)
      : 0;

  const openCriticalHighDefects = project.defects.filter(
    (d) =>
      (d.severity === 'critical' || d.severity === 'high') &&
      (d.status === 'open' || d.status === 'fixing')
  ).length;

  const securityItems = project.securityChecks.filter(
    (item) => item.category === 'security'
  );
  const securityPassedCount = securityItems.filter((item) => item.checked).length;
  const securityTotalCount = securityItems.length;

  const qualityItems = project.securityChecks.filter(
    (item) => item.category === 'quality'
  );
  const qualityPassedCount = qualityItems.filter((item) => item.checked).length;

  if (mustReqs.length === 0) {
    blockers.push('Chưa có yêu cầu mức Bắt buộc (Must) nào được định nghĩa tại Gate 2.');
  } else if (mustCoveredCount < mustReqs.length) {
    blockers.push(
      `Mới kiểm thử đạt ${mustCoveredCount}/${mustReqs.length} yêu cầu Bắt buộc (Must).`
    );
  }

  if (openCriticalHighDefects > 0) {
    blockers.push(
      `Còn ${openCriticalHighDefects} lỗi mức Nghiêm trọng/Cao chưa được xử lý xong.`
    );
  }

  if (securityPassedCount < securityTotalCount) {
    warnings.push(
      `Checklist bảo mật Gate 9 mới hoàn thành ${securityPassedCount}/${securityTotalCount} mục.`
    );
  }

  if (qualityPassedCount < qualityItems.length) {
    warnings.push(
      `Checklist chất lượng Gate 9 mới hoàn thành ${qualityPassedCount}/${qualityItems.length} mục.`
    );
  }

  if (!project.packaging.rollbackVersion.trim()) {
    blockers.push('Chưa khai báo phiên bản Rollback an toàn trước khi phát hành.');
  }

  const gateScore =
    project.gates.filter((g) => isGateCompleted(g.status)).length /
    Math.max(1, project.gates.length);
  const testScore = mustReqs.length > 0 ? mustCoveredCount / mustReqs.length : 0;
  const secScore =
    project.securityChecks.length > 0
      ? project.securityChecks.filter((s) => s.checked).length /
        project.securityChecks.length
      : 0;
  const defectPenalty = openCriticalHighDefects > 0 ? 0.25 : 0;

  const scorePercent = Math.max(
    0,
    Math.min(
      100,
      Math.round((gateScore * 0.35 + testScore * 0.35 + secScore * 0.3 - defectPenalty) * 100)
    )
  );

  return {
    ready: blockers.length === 0,
    scorePercent,
    blockers,
    warnings,
    mustCount: mustReqs.length,
    mustCoveredCount,
    mustCoveragePercent,
    openCriticalHighDefects,
    securityPassedCount,
    securityTotalCount,
  };
}

const SECRET_PATTERNS: RegExp[] = [
  /(GEMINI_API_KEY|API_KEY|SECRET_KEY|ACCESS_TOKEN|PRIVATE_KEY|PASSWORD)\s*[:=]\s*["']?[A-Za-z0-9_\-\.]{6,}["']?/gi,
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi,
  /\bsk-[A-Za-z0-9]{16,}\b/g,
  /\bghp_[A-Za-z0-9]{16,}\b/g,
  /\bAIza[0-9A-Za-z\-_]{20,}\b/g,
];

export function redactSensitiveSecrets(input: string): {
  sanitized: string;
  redactedCount: number;
} {
  let sanitized = input;
  let redactedCount = 0;

  for (const pattern of SECRET_PATTERNS) {
    sanitized = sanitized.replace(pattern, () => {
      redactedCount += 1;
      return '[ĐÃ_ẨN_THÔNG_TIN_NHẠY_CẢM]';
    });
  }

  return { sanitized, redactedCount };
}

export function buildScopedContextPack(
  project: SopProject,
  gateId: number,
  taskId?: string
): ContextPackResult {
  const gateDef = GATE_DEFINITIONS.find((d) => d.id === gateId);
  const gateState = project.gates.find((g) => g.gateId === gateId);
  const prdGate = project.gates.find((g) => g.gateId === 2);
  const archGate = project.gates.find((g) => g.gateId === 4);
  const sysGate = project.gates.find((g) => g.gateId === 3);
  const selectedTask = taskId
    ? project.tasks.find((t) => t.id === taskId)
    : undefined;

  const openDefects = project.defects.filter(
    (d) => d.status === 'open' || d.status === 'fixing'
  );

  const sections = [
    `# CONTEXT PACK — ${project.name} (${gateDef?.code ?? `Gate ${gateId}`})`,
    '',
    '## 1. README & Mục tiêu dự án',
    project.readmeContent.trim(),
    '',
    `## 2. Giai đoạn hiện tại: ${gateDef?.title ?? ''}`,
    `- Mục tiêu cổng: ${gateDef?.goal ?? ''}`,
    `- Tài liệu đầu ra: ${gateDef?.deliverableFile ?? ''}`,
    `- Trạng thái hiện tại: ${gateState ? GATE_STATUS_META[gateState.status].label : 'Chưa rõ'}`,
    '',
    '## 3. PRD & Yêu cầu liên quan',
    prdGate?.documentContent.trim() || '(Chưa soạn PRD)',
    project.requirements.length > 0
      ? project.requirements
          .map(
            (r) =>
              `- [${r.id}] (${r.type} · ${r.moscow.toUpperCase()}) ${r.title} -> Nghiệm thu: ${r.acceptanceCriteria}`
          )
          .join('\n')
      : '- Chưa có yêu cầu chi tiết.',
    '',
    '## 4. Kiến trúc, ADR & Luồng hệ thống liên quan',
    archGate?.documentContent.trim() || '(Chưa chốt kiến trúc)',
    sysGate?.documentContent.trim() ? `\n### System Model\n${sysGate.documentContent.trim()}` : '',
    '',
    '## 5. Nhiệm vụ hiện tại & Tiêu chí nghiệm thu',
    selectedTask
      ? [
          `- Task ID: ${selectedTask.id} — ${selectedTask.title}`,
          `- Module: ${selectedTask.moduleName}`,
          `- Mục tiêu: ${selectedTask.goal}`,
          `- Phạm vi file: ${selectedTask.targetFiles}`,
          `- Không được sửa: ${selectedTask.doNotTouch}`,
          `- Tiêu chí nghiệm thu: ${selectedTask.acceptanceCriteria}`,
          `- Lệnh test: ${selectedTask.testCommand}`,
        ].join('\n')
      : gateState?.documentContent.trim() || '(Chưa chọn task cụ thể)',
    '',
    '## 6. Test & Lỗi đã biết',
    openDefects.length > 0
      ? openDefects
          .map(
            (d) =>
              `- [${d.id}] (${d.severity.toUpperCase()}) ${d.title} — Trạng thái: ${d.status}`
          )
          .join('\n')
      : '- Hiện không có lỗi đang mở.',
    '',
    '## 7. Ràng buộc bắt buộc (Constraints)',
    '- Không tự coi giả định là yêu cầu đã xác nhận.',
    '- Không tự ý thay đổi schema, API contract, quyền hoặc thêm thư viện ngoài scope nếu chưa xin duyệt.',
    '- Không tuyên bố test PASS nếu chưa chạy kiểm chứng thực tế.',
    '- Không đưa secrets, mật khẩu hoặc token vào code/log.',
  ].filter((line) => line !== undefined);

  const rawMarkdown = sections.join('\n');
  const { sanitized, redactedCount } = redactSensitiveSecrets(rawMarkdown);
  const estimatedTokens = Math.ceil(sanitized.length / 4);

  return {
    markdown: sanitized,
    redactedCount,
    estimatedTokens,
  };
}

export function evaluatePlatformReadiness(
  project: SopProject
): PlatformReadinessItem[] {
  const pkg = project.packaging;
  const release = evaluateReleaseReadiness(project);
  const shortNameValid =
    pkg.shortName.trim().length > 0 && pkg.shortName.trim().length <= 12;
  const hasAppId = /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/i.test(pkg.appId.trim());

  return [
    {
      platform: 'web',
      label: 'Web & Cloud (HTTPS)',
      ready: pkg.appName.trim().length > 0 && pkg.version.trim().length > 0 && release.openCriticalHighDefects === 0,
      checks: [
        { label: 'Tên ứng dụng & phiên bản hợp lệ', ok: pkg.appName.trim().length > 0 && pkg.version.trim().length > 0 },
        { label: 'Không còn lỗi Critical/High đang mở', ok: release.openCriticalHighDefects === 0 },
        { label: 'Có phiên bản Rollback dự phòng', ok: pkg.rollbackVersion.trim().length > 0 },
      ],
    },
    {
      platform: 'local',
      label: 'Local & Offline-First',
      ready: pkg.offlineEnabled && pkg.localPort >= 1024 && pkg.localPort <= 65535,
      checks: [
        { label: 'Chế độ Offline Service Worker bật', ok: pkg.offlineEnabled },
        { label: `Cổng Local hợp lệ (${pkg.localPort})`, ok: pkg.localPort >= 1024 && pkg.localPort <= 65535 },
        { label: 'Hỗ trợ sao lưu/khôi phục JSON cục bộ', ok: true },
      ],
    },
    {
      platform: 'ios',
      label: 'iPhone (iOS PWA & Capacitor)',
      ready: shortNameValid && pkg.offlineEnabled && hasAppId,
      checks: [
        { label: 'Short name <= 12 ký tự cho màn hình chính iPhone', ok: shortNameValid },
        { label: 'Apple Touch Icon 180x180 PNG & meta iOS đầy đủ', ok: true },
        { label: 'App Bundle ID chuẩn (vd: vn.sop.app)', ok: hasAppId },
      ],
    },
    {
      platform: 'android',
      label: 'Android (Chrome PWA & APK)',
      ready: shortNameValid && pkg.offlineEnabled && hasAppId,
      checks: [
        { label: 'Manifest icons 192x192, 512x512 & Maskable safe-zone', ok: true },
        { label: 'Hỗ trợ cài đặt trực tiếp (beforeinstallprompt)', ok: pkg.offlineEnabled },
        { label: 'Package ID chuẩn Android/Capacitor', ok: hasAppId },
      ],
    },
  ];
}

export function validateRequirementInput(
  input: Partial<RequirementItem>,
  existingIds: string[]
): string | null {
  const id = input.id?.trim() ?? '';
  if (!id) return 'Vui lòng nhập Mã yêu cầu (ví dụ: FR-05 hoặc NFR-02).';
  if (!/^(FR|NFR)-\d{2,}$/i.test(id)) {
    return 'Mã yêu cầu phải đúng định dạng FR-XX hoặc NFR-XX (ví dụ: FR-05).';
  }
  if (existingIds.some((eid) => eid.toUpperCase() === id.toUpperCase())) {
    return `Mã yêu cầu ${id.toUpperCase()} đã tồn tại.`;
  }
  if (!input.title?.trim()) return 'Vui lòng nhập tên yêu cầu.';
  if (!input.acceptanceCriteria?.trim()) {
    return 'Vui lòng nhập Tiêu chí nghiệm thu kiểm tra được.';
  }
  return null;
}

export function validateTaskInput(
  input: Partial<BuildTaskItem>,
  existingIds: string[]
): string | null {
  const id = input.id?.trim() ?? '';
  if (!id) return 'Vui lòng nhập Mã Task (ví dụ: TASK-04).';
  if (existingIds.some((eid) => eid.toUpperCase() === id.toUpperCase())) {
    return `Mã Task ${id.toUpperCase()} đã tồn tại.`;
  }
  if (!input.title?.trim()) return 'Vui lòng nhập tên Task.';
  if (!input.acceptanceCriteria?.trim()) {
    return 'Mỗi Task phải có Tiêu chí nghiệm thu (Acceptance Criteria).';
  }
  return null;
}

export function validateDefectInput(input: Partial<DefectItem>): string | null {
  if (!input.title?.trim()) return 'Vui lòng mô tả ngắn gọn lỗi.';
  if (!input.stepsToReproduce?.trim()) {
    return 'Vui lòng ghi rõ các bước tái hiện lỗi (Steps to reproduce).';
  }
  return null;
}
