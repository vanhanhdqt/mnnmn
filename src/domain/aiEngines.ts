import type {
  BusinessBuilderState,
  GrowthOperationState,
  SopProject,
} from '../types/sop';
import { evaluateReleaseReadiness, isGateCompleted } from './sopEngine';

export interface ProductStageSummary {
  id: string;
  title: string;
  detail: string;
  gateId: number;
  completed: boolean;
}

export interface UnitEconomicsResult {
  grossProfitPerCustomerVnd: number;
  grossMarginPercent: number;
  breakEvenCustomers: number | null;
  monthlyRevenueVnd: number;
  monthlyTotalCostVnd: number;
  monthlyNetProfitVnd: number;
  cacPaybackMonths: number | null;
  viable: boolean;
}

export interface OperationSummaryResult {
  totalRevenueVnd: number;
  totalCostVnd: number;
  netProfitVnd: number;
  costToRevenuePercent: number | null;
  openTicketsCount: number;
  avgCsat: number | null;
  shippedImprovementsCount: number;
}

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('vi-VN').format(rounded);
  return `${formatted} đ`;
}

export function evaluateProductBuilderStages(
  project: SopProject
): ProductStageSummary[] {
  const gateDone = (id: number) => {
    const g = project.gates.find((item) => item.gateId === id);
    return g ? isGateCompleted(g.status) : false;
  };
  const release = evaluateReleaseReadiness(project);
  const doneTasks = project.tasks.filter((t) => t.status === 'done').length;

  return [
    {
      id: 'idea',
      title: '1. Phân tích ý tưởng & PRD',
      detail: `Gate 0–2 · ${project.requirements.length} yêu cầu đã khai báo`,
      gateId: 0,
      completed: gateDone(0) && gateDone(1) && gateDone(2),
    },
    {
      id: 'arch',
      title: '2. Thiết kế hệ thống & Kiến trúc',
      detail: 'Gate 3–4 · Luồng dữ liệu, Failure Modes & ADR',
      gateId: 4,
      completed: gateDone(3) && gateDone(4),
    },
    {
      id: 'coding',
      title: '3. Coding theo Task nhỏ',
      detail: `Gate 5–6 · ${doneTasks}/${project.tasks.length} task hoàn thành`,
      gateId: 6,
      completed:
        gateDone(5) &&
        gateDone(6) &&
        (project.tasks.length === 0 || doneTasks === project.tasks.length),
    },
    {
      id: 'testing',
      title: '4. Kiểm thử & Tích hợp',
      detail: `Gate 7–8 · Bao phủ Must ${release.mustCoveragePercent}%`,
      gateId: 8,
      completed: gateDone(7) && gateDone(8) && release.openCriticalHighDefects === 0,
    },
    {
      id: 'security',
      title: '5. Bảo mật & Chất lượng',
      detail: `Gate 9 · ${release.securityPassedCount}/${release.securityTotalCount} mục bảo mật`,
      gateId: 9,
      completed:
        gateDone(9) &&
        release.securityPassedCount === release.securityTotalCount,
    },
    {
      id: 'deploy',
      title: '6. Đóng gói & Triển khai',
      detail: `Gate 10 · Phiên bản ${project.packaging.version}`,
      gateId: 10,
      completed: gateDone(10) && release.ready,
    },
  ];
}

export function calculateUnitEconomics(
  biz: BusinessBuilderState
): UnitEconomicsResult {
  const price = Math.max(0, Math.round(biz.pricePerCustomerVnd));
  const variableCost = Math.max(0, Math.round(biz.variableCostPerCustomerVnd));
  const fixedCost = Math.max(0, Math.round(biz.fixedCostMonthlyVnd));
  const cac = Math.max(0, Math.round(biz.cacVnd));
  const customers = Math.max(0, Math.round(biz.targetCustomers));

  const grossProfitPerCustomerVnd = price - variableCost;
  const grossMarginPercent =
    price > 0 ? Math.round((grossProfitPerCustomerVnd / price) * 100) : 0;

  const breakEvenCustomers =
    grossProfitPerCustomerVnd > 0
      ? Math.ceil(fixedCost / grossProfitPerCustomerVnd)
      : null;

  const monthlyRevenueVnd = price * customers;
  const monthlyTotalCostVnd = fixedCost + variableCost * customers;
  const monthlyNetProfitVnd = monthlyRevenueVnd - monthlyTotalCostVnd;

  const cacPaybackMonths =
    grossProfitPerCustomerVnd > 0
      ? Number((cac / grossProfitPerCustomerVnd).toFixed(1))
      : null;

  return {
    grossProfitPerCustomerVnd,
    grossMarginPercent,
    breakEvenCustomers,
    monthlyRevenueVnd,
    monthlyTotalCostVnd,
    monthlyNetProfitVnd,
    cacPaybackMonths,
    viable: grossProfitPerCustomerVnd > 0 && monthlyNetProfitVnd >= 0,
  };
}

export function calculateOperationSummary(
  ops: GrowthOperationState
): OperationSummaryResult {
  let totalRevenueVnd = 0;
  let totalCostVnd = 0;

  for (const entry of ops.ledger) {
    const amt = Math.max(0, Math.round(entry.amountVnd));
    if (entry.kind === 'revenue') {
      totalRevenueVnd += amt;
    } else {
      totalCostVnd += amt;
    }
  }

  const netProfitVnd = totalRevenueVnd - totalCostVnd;
  const costToRevenuePercent =
    totalRevenueVnd > 0
      ? Math.round((totalCostVnd / totalRevenueVnd) * 100)
      : null;

  const openTicketsCount = ops.tickets.filter(
    (t) => t.status !== 'resolved'
  ).length;

  const ratedTickets = ops.tickets.filter(
    (t) => t.satisfaction >= 1 && t.satisfaction <= 5
  );
  const avgCsat =
    ratedTickets.length > 0
      ? Number(
          (
            ratedTickets.reduce((sum, t) => sum + t.satisfaction, 0) /
            ratedTickets.length
          ).toFixed(1)
        )
      : null;

  const shippedImprovementsCount = ops.improvements.filter(
    (i) => i.status === 'shipped'
  ).length;

  return {
    totalRevenueVnd,
    totalCostVnd,
    netProfitVnd,
    costToRevenuePercent,
    openTicketsCount,
    avgCsat,
    shippedImprovementsCount,
  };
}

export function buildEngineContextPack(
  project: SopProject,
  engine: 'product' | 'business' | 'growth'
): string {
  if (engine === 'product') {
    const stages = evaluateProductBuilderStages(project);
    return [
      `# CONTEXT: AI PRODUCT BUILDER — ${project.name}`,
      `- Mục tiêu: ${project.summary}`,
      `- Nền tảng: ${project.packaging.targetPlatforms.join(', ')}`,
      '',
      '## Trạng thái 6 chặng Product Builder',
      ...stages.map(
        (s) => `- ${s.title}: ${s.completed ? 'Đạt' : 'Đang hoàn thiện'} (${s.detail})`
      ),
      '',
      '## Yêu cầu & Lỗi hiện tại',
      ...project.requirements.map(
        (r) => `- [${r.id}] (${r.moscow.toUpperCase()}) ${r.title}`
      ),
      ...project.defects.map(
        (d) => `- [${d.id}] (${d.severity.toUpperCase()}) ${d.title} [${d.status}]`
      ),
    ].join('\n');
  }

  if (engine === 'business') {
    const econ = calculateUnitEconomics(project.business);
    return [
      `# CONTEXT: AI BUSINESS BUILDER — ${project.name}`,
      `- Phân khúc khách hàng: ${project.business.targetSegment}`,
      `- Nỗi đau cốt lõi: ${project.business.customerPain}`,
      `- Quy mô thị trường: ${project.business.marketSizeNote}`,
      `- Lợi thế khác biệt (USP): ${project.business.uniqueValueProp}`,
      `- Mô hình doanh thu: ${project.business.revenueModel}`,
      `- Giá bán: ${formatVnd(project.business.pricePerCustomerVnd)} / khách / tháng`,
      `- Chi phí biến đổi: ${formatVnd(project.business.variableCostPerCustomerVnd)} / khách`,
      `- Chi phí cố định tháng: ${formatVnd(project.business.fixedCostMonthlyVnd)}`,
      `- CAC: ${formatVnd(project.business.cacVnd)}`,
      `- Điểm hòa vốn: ${econ.breakEvenCustomers !== null ? `${econ.breakEvenCustomers} khách` : 'Không khả thi (lãi gộp <= 0)'}`,
      `- Lợi nhuận ròng dự kiến (${project.business.targetCustomers} khách): ${formatVnd(econ.monthlyNetProfitVnd)}`,
      '',
      '## Đối thủ cạnh tranh',
      ...project.business.competitors.map(
        (c) =>
          `- ${c.name} (${formatVnd(c.priceVnd)}): Mạnh: ${c.strength} | Khoảng trống: ${c.weaknessGap}`
      ),
    ].join('\n');
  }

  const ops = calculateOperationSummary(project.operations);
  return [
    `# CONTEXT: AI GROWTH & OPERATION — ${project.name}`,
    `- Tổng thu thực tế: ${formatVnd(ops.totalRevenueVnd)}`,
    `- Tổng chi thực tế: ${formatVnd(ops.totalCostVnd)}`,
    `- Lợi nhuận ròng: ${formatVnd(ops.netProfitVnd)}`,
    `- Phiếu hỗ trợ đang mở: ${ops.openTicketsCount}`,
    `- Điểm hài lòng (CSAT): ${ops.avgCsat ?? 'Chưa có'}/5`,
    '',
    '## Phản hồi & Hỗ trợ khách hàng gần đây',
    ...project.operations.tickets.map(
      (t) => `- [${t.id}] ${t.customerName} (${t.channel}): ${t.topic} [${t.status}]`
    ),
    '',
    '## Backlog cải tiến sản phẩm',
    ...project.operations.improvements.map(
      (i) => `- [${i.id}] (${i.impact.toUpperCase()}) ${i.title} [${i.status}]`
    ),
  ].join('\n');
}
