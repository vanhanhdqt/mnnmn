import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWeeklyOperatingReviewMarkdown,
  calculateSupportWorkload,
  createDefaultGoNoGoChecks,
  createSampleCompanySopState,
  evaluateGoNoGoReadiness,
  evaluateMarketFilter,
} from './onePersonCompany';
import { createSampleProject } from './sopCatalog';

test('evaluateMarketFilter computes total score and flags weak criteria (<=2)', () => {
  const strong = evaluateMarketFilter({
    painLevel: 5,
    willingnessToPay: 4,
    usageFrequency: 5,
    standardization: 5,
    selfService: 5,
    variableCostControl: 4,
    channelAccess: 4,
    riskContainment: 4,
  });
  assert.equal(strong.totalScore, 36);
  assert.equal(strong.verdict, 'strong');
  assert.equal(strong.weakCriteria.length, 0);

  const weak = evaluateMarketFilter({
    painLevel: 2,
    willingnessToPay: 1,
    usageFrequency: 3,
    standardization: 3,
    selfService: 3,
    variableCostControl: 3,
    channelAccess: 3,
    riskContainment: 3,
  });
  assert.equal(weak.verdict, 'weak');
  assert.equal(weak.weakCriteria.length, 2);
});

test('calculateSupportWorkload matches SOP Section 6.5 scenario (10,000 customers -> 7.5 hrs/week)', () => {
  const result = calculateSupportWorkload({
    totalCustomers: 10000,
    weeklyTicketRatePercent: 2,
    aiVerifiedResolutionPercent: 85,
    minutesPerHumanTicket: 15,
  });

  assert.equal(result.weeklyTotalTickets, 200);
  assert.equal(result.aiResolvedTickets, 170);
  assert.equal(result.humanEscalatedTickets, 30);
  assert.equal(result.founderHoursPerWeek, 7.5);
  assert.equal(result.needsHumanSupportOrAutomation, false);

  const overloaded = calculateSupportWorkload({
    totalCustomers: 10000,
    weeklyTicketRatePercent: 5,
    aiVerifiedResolutionPercent: 70,
    minutesPerHumanTicket: 15,
  });
  assert.equal(overloaded.needsHumanSupportOrAutomation, true);
});

test('evaluateGoNoGoReadiness blocks 1,000+ customer scale when critical items fail', () => {
  const checks = createDefaultGoNoGoChecks();
  const initial = evaluateGoNoGoReadiness(checks);
  assert.equal(initial.readyFor1000Plus, false);
  assert.ok(initial.criticalBlockers.length > 0);

  const allPassed = checks.map((c) => ({ ...c, status: 'passed' as const }));
  const ready = evaluateGoNoGoReadiness(allPassed);
  assert.equal(ready.readyFor1000Plus, true);
  assert.equal(ready.readinessPercent, 100);
});

test('buildWeeklyOperatingReviewMarkdown generates valid Vietnamese summary with sample project', () => {
  const project = createSampleProject();
  project.companySop = createSampleCompanySopState();
  const md = buildWeeklyOperatingReviewMarkdown(project);
  assert.ok(md.includes('WEEKLY OPERATING REVIEW'));
  assert.ok(md.includes('14.220.000 đ'));
  assert.ok(md.includes('APR-20261129-01'));
});
