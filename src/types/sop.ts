export type GateStatus =
  | 'not_started'
  | 'in_progress'
  | 'blocked'
  | 'review'
  | 'passed'
  | 'risk_accepted';

export type TargetPlatform = 'web' | 'local' | 'ios' | 'android';

export type MoSCoW = 'must' | 'should' | 'could' | 'wont';

export type ReqType = 'FR' | 'NFR';

export type TestLayer = 'unit' | 'integration' | 'e2e' | 'regression' | 'security';

export type TestStatus = 'not_run' | 'passed' | 'failed';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type DefectStatus = 'open' | 'fixing' | 'resolved' | 'verified';

export interface GateCheckItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface GateDefinition {
  id: number;
  code: string;
  title: string;
  shortTitle: string;
  weekRef: string;
  competencyId: string;
  goal: string;
  ownerRole: string;
  deliverableFile: string;
  steps: string[];
  promptTemplate: string;
  defaultChecklist: string[];
}

export interface GateState {
  gateId: number;
  status: GateStatus;
  owner: string;
  decisionNote: string;
  documentContent: string;
  checklist: GateCheckItem[];
  updatedAt: string;
}

export interface RequirementItem {
  id: string;
  type: ReqType;
  title: string;
  moscow: MoSCoW;
  acceptanceCriteria: string;
  clarified: boolean;
}

export interface BuildTaskItem {
  id: string;
  title: string;
  moduleName: string;
  goal: string;
  targetFiles: string;
  doNotTouch: string;
  acceptanceCriteria: string;
  testCommand: string;
  checkpointTag: string;
  status: 'todo' | 'doing' | 'done';
}

export interface TestCaseItem {
  id: string;
  requirementId: string;
  layer: TestLayer;
  title: string;
  steps: string;
  expected: string;
  actual: string;
  status: TestStatus;
}

export interface DefectItem {
  id: string;
  title: string;
  severity: Severity;
  requirementId: string;
  stepsToReproduce: string;
  rootCause: string;
  fixPlan: string;
  status: DefectStatus;
}

export interface SecurityCheckItem {
  id: string;
  category: 'security' | 'quality';
  label: string;
  checked: boolean;
  evidence: string;
}

export interface PlatformPackageConfig {
  appId: string;
  appName: string;
  shortName: string;
  version: string;
  targetPlatforms: TargetPlatform[];
  localPort: number;
  offlineEnabled: boolean;
  iosBundleVerified: boolean;
  androidApkVerified: boolean;
  rollbackVersion: string;
}

export interface CompetitorItem {
  id: string;
  name: string;
  priceVnd: number;
  strength: string;
  weaknessGap: string;
}

export interface BusinessBuilderState {
  targetSegment: string;
  customerPain: string;
  marketSizeNote: string;
  uniqueValueProp: string;
  revenueModel: 'subscription' | 'one_time' | 'freemium' | 'commission';
  pricePerCustomerVnd: number;
  variableCostPerCustomerVnd: number;
  fixedCostMonthlyVnd: number;
  cacVnd: number;
  targetCustomers: number;
  competitors: CompetitorItem[];
}

export interface CustomerSupportTicket {
  id: string;
  customerName: string;
  channel: 'Zalo' | 'Facebook' | 'Email' | 'Hotline' | 'In-App';
  topic: string;
  status: 'new' | 'supporting' | 'resolved';
  satisfaction: number; // 1..5
  createdAt: string;
}

export interface OperationLedgerEntry {
  id: string;
  kind: 'revenue' | 'cost';
  category: string;
  amountVnd: number;
  note: string;
  dateIso: string;
}

export interface ImprovementItem {
  id: string;
  title: string;
  source: string;
  impact: 'high' | 'medium' | 'low';
  status: 'backlog' | 'in_progress' | 'shipped';
}

export interface GrowthOperationState {
  tickets: CustomerSupportTicket[];
  ledger: OperationLedgerEntry[];
  improvements: ImprovementItem[];
}

export type ScaleStageId = 'stage_a' | 'stage_b' | 'stage_c' | 'stage_d';

export interface MarketFilterScores {
  painLevel: number; // 1..5
  willingnessToPay: number; // 1..5
  usageFrequency: number; // 1..5
  standardization: number; // 1..5
  selfService: number; // 1..5
  variableCostControl: number; // 1..5
  channelAccess: number; // 1..5
  riskContainment: number; // 1..5
}

export interface SupportWorkloadModel {
  totalCustomers: number;
  weeklyTicketRatePercent: number;
  aiVerifiedResolutionPercent: number;
  minutesPerHumanTicket: number;
}

export interface ApprovalRequestItem {
  id: string;
  requestingAgent: string;
  action: string;
  resource: string;
  reason: string;
  riskLevel: Severity;
  reversibility: 'reversible' | 'partially_reversible' | 'irreversible';
  estimatedCostVnd: number;
  validationEvidence: string;
  decision: 'pending' | 'approved' | 'rejected';
  decisionNote: string;
  createdAt: string;
}

export type IncidentSeverity = 'SEV-1' | 'SEV-2' | 'SEV-3' | 'SEV-4';

export interface IncidentRecordItem {
  id: string;
  severity: IncidentSeverity;
  summary: string;
  systemsAffected: string;
  tenantsAffected: string;
  containmentActions: string;
  rootCause: string;
  status: 'investigating' | 'contained' | 'resolved';
  owner: string;
  detectedAt: string;
}

export type GoNoGoStatus = 'passed' | 'not_passed' | 'na';

export interface GoNoGoCheckItem {
  id: string;
  group:
    | 'product_market'
    | 'tech_reliability'
    | 'security_data'
    | 'ai_automation'
    | 'business_ops';
  label: string;
  critical: boolean;
  status: GoNoGoStatus;
  evidence: string;
}

export interface NinetyDayMilestone {
  id: string;
  weekRange: string;
  title: string;
  deliverable: string;
  completed: boolean;
}

export interface AgentRoleItem {
  id: string;
  name: string;
  mission: string;
  requiredOutput: string;
  authorityLevel: 'auto' | 'propose_human_approve' | 'human_only';
  active: boolean;
}

export interface OnePersonCompanyState {
  scaleStage: ScaleStageId;
  marketFilter: MarketFilterScores;
  supportWorkload: SupportWorkloadModel;
  approvals: ApprovalRequestItem[];
  incidents: IncidentRecordItem[];
  goNoGoChecks: GoNoGoCheckItem[];
  ninetyDayPlan: NinetyDayMilestone[];
  agents: AgentRoleItem[];
}

export interface SopProject {
  id: string;
  name: string;
  summary: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
  readmeContent: string;
  changelogContent: string;
  adrContent: string;
  gates: GateState[];
  requirements: RequirementItem[];
  tasks: BuildTaskItem[];
  testCases: TestCaseItem[];
  defects: DefectItem[];
  securityChecks: SecurityCheckItem[];
  packaging: PlatformPackageConfig;
  business: BusinessBuilderState;
  operations: GrowthOperationState;
  companySop: OnePersonCompanyState;
}

export interface GateTransitionResult {
  allowed: boolean;
  blockers: string[];
  warnings: string[];
  checklistPercent: number;
}

export interface ReleaseReadinessResult {
  ready: boolean;
  scorePercent: number;
  blockers: string[];
  warnings: string[];
  mustCount: number;
  mustCoveredCount: number;
  mustCoveragePercent: number;
  openCriticalHighDefects: number;
  securityPassedCount: number;
  securityTotalCount: number;
}

export interface ContextPackResult {
  markdown: string;
  redactedCount: number;
  estimatedTokens: number;
}

export interface PlatformReadinessItem {
  platform: TargetPlatform;
  label: string;
  ready: boolean;
  checks: { label: string; ok: boolean }[];
}
