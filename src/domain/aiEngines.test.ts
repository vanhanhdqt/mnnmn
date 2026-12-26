import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleProject } from './sopCatalog';
import {
  buildEngineContextPack,
  calculateOperationSummary,
  calculateUnitEconomics,
  evaluateProductBuilderStages,
  formatVnd,
} from './aiEngines';

test('calculateUnitEconomics computes VND break-even, net profit and CAC payback accurately', () => {
  const econ = calculateUnitEconomics({
    targetSegment: 'Hộ kinh doanh cá thể',
    customerPain: 'Ghi sổ tay dễ thất thoát',
    marketSizeNote: '500.000 hộ',
    uniqueValueProp: 'Offline-first',
    revenueModel: 'subscription',
    pricePerCustomerVnd: 99000,
    variableCostPerCustomerVnd: 9000,
    fixedCostMonthlyVnd: 9000000,
    cacVnd: 180000,
    targetCustomers: 150,
    competitors: [],
  });

  assert.equal(econ.grossProfitPerCustomerVnd, 90000);
  assert.equal(econ.grossMarginPercent, 91);
  assert.equal(econ.breakEvenCustomers, 100);
  assert.equal(econ.monthlyRevenueVnd, 14850000);
  assert.equal(econ.monthlyTotalCostVnd, 10350000);
  assert.equal(econ.monthlyNetProfitVnd, 4500000);
  assert.equal(econ.cacPaybackMonths, 2.0);
  assert.equal(econ.viable, true);
});

test('calculateUnitEconomics handles non-viable pricing (price <= variableCost) safely without Infinity', () => {
  const econ = calculateUnitEconomics({
    targetSegment: 'Test',
    customerPain: 'Test',
    marketSizeNote: 'Test',
    uniqueValueProp: 'Test',
    revenueModel: 'subscription',
    pricePerCustomerVnd: 10000,
    variableCostPerCustomerVnd: 15000,
    fixedCostMonthlyVnd: 5000000,
    cacVnd: 50000,
    targetCustomers: 50,
    competitors: [],
  });

  assert.equal(econ.grossProfitPerCustomerVnd, -5000);
  assert.equal(econ.breakEvenCustomers, null);
  assert.equal(econ.cacPaybackMonths, null);
  assert.equal(econ.viable, false);
});

test('calculateOperationSummary aggregates revenue, costs, open tickets and CSAT', () => {
  const summary = calculateOperationSummary({
    tickets: [
      {
        id: 'SUP-01',
        customerName: 'Tiệm Cô Ba',
        channel: 'Zalo',
        topic: 'Hỏi cách xuất Excel',
        status: 'resolved',
        satisfaction: 5,
        createdAt: '2026-11-28T08:00:00.000Z',
      },
      {
        id: 'SUP-02',
        customerName: 'Quán Bún Bò Huế',
        channel: 'Hotline',
        topic: 'Cài đặt lên iPhone',
        status: 'supporting',
        satisfaction: 4,
        createdAt: '2026-11-29T08:00:00.000Z',
      },
    ],
    ledger: [
      {
        id: 'LED-01',
        kind: 'revenue',
        category: 'Thuê bao gói Pro',
        amountVnd: 12000000,
        note: '120 khách hàng',
        dateIso: '2026-11-29',
      },
      {
        id: 'LED-02',
        kind: 'cost',
        category: 'Hạ tầng Cloud & AI API',
        amountVnd: 3000000,
        note: 'Tháng 11',
        dateIso: '2026-11-29',
      },
    ],
    improvements: [
      {
        id: 'IMP-01',
        title: 'Thêm quét mã VietQR',
        source: 'SUP-01',
        impact: 'high',
        status: 'shipped',
      },
    ],
  });

  assert.equal(summary.totalRevenueVnd, 12000000);
  assert.equal(summary.totalCostVnd, 3000000);
  assert.equal(summary.netProfitVnd, 9000000);
  assert.equal(summary.costToRevenuePercent, 25);
  assert.equal(summary.openTicketsCount, 1);
  assert.equal(summary.avgCsat, 4.5);
  assert.equal(summary.shippedImprovementsCount, 1);
});

test('evaluateProductBuilderStages and buildEngineContextPack work with sample project', () => {
  const project = createSampleProject();
  const stages = evaluateProductBuilderStages(project);
  assert.equal(stages.length, 6);
  assert.equal(stages[0].completed, true);
  assert.equal(stages[1].completed, true);

  const bizCtx = buildEngineContextPack(project, 'business');
  assert.ok(bizCtx.includes('AI BUSINESS BUILDER'));
  assert.ok(formatVnd(99000).includes('99.000'));
});
