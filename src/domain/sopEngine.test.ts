import test from 'node:test';
import assert from 'node:assert/strict';
import { createBlankProject, createSampleProject } from './sopCatalog';
import {
  buildScopedContextPack,
  evaluateGateTransition,
  evaluatePlatformReadiness,
  evaluateReleaseReadiness,
  formatVietnamDateTime,
  redactSensitiveSecrets,
  validateDefectInput,
  validateRequirementInput,
  validateTaskInput,
} from './sopEngine';

test('evaluateGateTransition blocks Gate 1 when Gate 0 is not completed', () => {
  const project = createBlankProject({
    name: 'App Quản Lý Kho',
    summary: 'Quản lý nhập xuất kho cho cửa hàng vật liệu.',
    owner: 'Lan Anh',
    targetPlatforms: ['web', 'local'],
  });

  const res = evaluateGateTransition(project, 1);
  assert.equal(res.allowed, false);
  assert.ok(res.blockers.some((b) => b.includes('Gate 0')));
});

test('evaluateGateTransition allows Gate 1 once Gate 0 is passed and doc is filled', () => {
  const project = createBlankProject({
    name: 'App Quản Lý Kho',
    summary: 'Quản lý nhập xuất kho cho cửa hàng vật liệu.',
    owner: 'Lan Anh',
    targetPlatforms: ['web', 'local'],
  });
  project.gates[0].status = 'passed';
  project.gates[1].documentContent = '# Problem Discovery\nMô tả đầy đủ quy trình As-Is và nguyên nhân gốc.';

  const res = evaluateGateTransition(project, 1);
  assert.equal(res.allowed, true);
  assert.equal(res.blockers.length, 0);
});

test('evaluateReleaseReadiness fails when open critical/high defect exists or Must req uncovered', () => {
  const project = createSampleProject();
  // Sample project has NFR-01 (must) with TC-04 status = not_run
  const initial = evaluateReleaseReadiness(project);
  assert.equal(initial.ready, false);
  assert.equal(initial.mustCount, 4);
  assert.equal(initial.mustCoveredCount, 3);

  // Mark TC-04 passed -> now 4/4 Must covered -> ready
  project.testCases[3].status = 'passed';
  const afterPass = evaluateReleaseReadiness(project);
  assert.equal(afterPass.ready, true);
  assert.equal(afterPass.mustCoveragePercent, 100);

  // Add an open high severity bug -> blocked again
  project.defects.push({
    id: 'BUG-99',
    title: 'Mất dữ liệu khi nhấn nút lưu hai lần',
    severity: 'high',
    requirementId: 'FR-01',
    stepsToReproduce: 'Bấm lưu liên tiếp 2 lần nhanh.',
    rootCause: 'Chưa khóa nút khi đang xử lý',
    fixPlan: 'Thêm debounce',
    status: 'open',
  });
  const withBug = evaluateReleaseReadiness(project);
  assert.equal(withBug.ready, false);
  assert.equal(withBug.openCriticalHighDefects, 1);
});

test('redactSensitiveSecrets hides API keys, tokens, and passwords in Context Pack', () => {
  const raw = 'GEMINI_API_KEY=AIzaSyDemoSecretKey1234567890\nAuthorization: Bearer mySecretTokenXYZ123';
  const { sanitized, redactedCount } = redactSensitiveSecrets(raw);
  assert.equal(redactedCount, 2);
  assert.ok(!sanitized.includes('AIzaSyDemoSecretKey1234567890'));
  assert.ok(!sanitized.includes('mySecretTokenXYZ123'));

  const project = createSampleProject();
  project.readmeContent += '\nPASSWORD=superSecretPassword123';
  const pack = buildScopedContextPack(project, 6, 'TASK-01');
  assert.ok(pack.redactedCount >= 1);
  assert.ok(!pack.markdown.includes('superSecretPassword123'));
  assert.ok(pack.markdown.includes('TASK-01'));
});

test('evaluatePlatformReadiness validates Web, Local, iPhone iOS and Android rules', () => {
  const project = createSampleProject();
  project.testCases[3].status = 'passed';
  const platforms = evaluatePlatformReadiness(project);
  assert.equal(platforms.length, 4);
  assert.ok(platforms.every((p) => p.ready));

  // Break iPhone/Android shortName (>12 chars)
  project.packaging.shortName = 'TenQuaDaiHon12KyTu';
  const updated = evaluatePlatformReadiness(project);
  const ios = updated.find((p) => p.platform === 'ios');
  const android = updated.find((p) => p.platform === 'android');
  assert.equal(ios?.ready, false);
  assert.equal(android?.ready, false);
});

test('formatVietnamDateTime formats ISO date to DD/MM/YYYY HH:mm in Asia/Ho_Chi_Minh', () => {
  const formatted = formatVietnamDateTime('2026-11-29T07:30:00.000Z');
  assert.equal(formatted, '29/11/2026 14:30');
});

test('validators reject empty or duplicate IDs cleanly', () => {
  assert.ok(validateRequirementInput({ id: 'INVALID', title: 'Test', acceptanceCriteria: 'Ok' }, []));
  assert.ok(validateRequirementInput({ id: 'FR-01', title: 'Test', acceptanceCriteria: 'Ok' }, ['FR-01']));
  assert.equal(validateRequirementInput({ id: 'FR-05', title: 'Xuất PDF', acceptanceCriteria: 'Xuất đúng UTF-8' }, ['FR-01']), null);

  assert.ok(validateTaskInput({ id: 'TASK-01', title: 'Test', acceptanceCriteria: 'Ok' }, ['TASK-01']));
  assert.equal(validateTaskInput({ id: 'TASK-09', title: 'Viết test', acceptanceCriteria: 'Pass' }, ['TASK-01']), null);

  assert.ok(validateDefectInput({ title: 'Lỗi', stepsToReproduce: '' }));
  assert.equal(validateDefectInput({ title: 'Lỗi lưu', stepsToReproduce: 'Bước 1: bấm lưu' }), null);
});
