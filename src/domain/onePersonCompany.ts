import type {
  AgentRoleItem,
  GoNoGoCheckItem,
  MarketFilterScores,
  NinetyDayMilestone,
  OnePersonCompanyState,
  ScaleStageId,
  SopProject,
  SupportWorkloadModel,
} from '../types/sop';
import { calculateOperationSummary, calculateUnitEconomics, formatVnd } from './aiEngines';
import { evaluateReleaseReadiness } from './sopEngine';

export interface ScaleStageMeta {
  id: ScaleStageId;
  code: string;
  customerRange: string;
  title: string;
  goal: string;
  exitGate: string;
}

export const SCALE_STAGES: ScaleStageMeta[] = [
  {
    id: 'stage_a',
    code: 'Giai đoạn A',
    customerRange: '0–10 KH pilot',
    title: 'Chứng minh vấn đề & giá trị',
    goal: 'Founder trực tiếp quan sát khách hàng, AI hỗ trợ nghiên cứu/code/test; chưa tự động hóa quá sớm.',
    exitGate: 'Người dùng hoàn thành tác vụ cốt lõi, có bằng chứng giá trị và tín hiệu sẵn sàng trả tiền.',
  },
  {
    id: 'stage_b',
    code: 'Giai đoạn B',
    customerRange: '10–100 KH',
    title: 'Chuẩn hóa & giảm phụ thuộc Founder',
    goal: 'Self-service onboarding, billing/CRM tự động, Knowledge Base + AI support chuyển người thật.',
    exitGate: 'Đa số khách kích hoạt không cần hướng dẫn riêng; biết rõ cost-to-serve; ticket lặp giảm dần.',
  },
  {
    id: 'stage_c',
    code: 'Giai đoạn C',
    customerRange: '100–1.000 KH',
    title: 'Scale có giới hạn & đo được',
    goal: 'Multi-tenant đã kiểm thử, queue/rate limit/quota, synthetic alert, L0/L1 AI support, đối soát tự động.',
    exitGate: 'Một khách lẻ không làm sập toàn hệ thống; chi phí biên dự đoán được; khôi phục theo mục tiêu.',
  },
  {
    id: 'stage_d',
    code: 'Giai đoạn D',
    customerRange: '1.000–10.000 KH',
    title: 'Vận hành theo hệ thống',
    goal: 'Tách prod/staging/dev, canary rollout, cohort/retention/cost theo tenant, help center & DR dự phòng.',
    exitGate: 'Onboarding, retention, chi phí, bảo mật, hỗ trợ và khôi phục đều nằm trong ngưỡng kiểm soát.',
  },
];

export const MARKET_FILTER_CRITERIA: {
  key: keyof MarketFilterScores;
  label: string;
  question: string;
}[] = [
  { key: 'painLevel', label: 'Mức độ đau', question: 'Vấn đề có thường xuyên, tốn thời gian hoặc gây tổn thất không?' },
  { key: 'willingnessToPay', label: 'Sẵn sàng trả tiền', question: 'Khách hàng đang trả tiền hoặc nguồn lực để xử lý vấn đề này chưa?' },
  { key: 'usageFrequency', label: 'Tần suất sử dụng', question: 'Nhu cầu lặp lại hằng ngày, tuần hay tháng?' },
  { key: 'standardization', label: 'Khả năng chuẩn hóa', question: '80–90% trường hợp có cùng một quy trình chuẩn không?' },
  { key: 'selfService', label: 'Tự phục vụ', question: 'Khách hàng có thể tự đăng ký, tự hiểu và tự dùng không?' },
  { key: 'variableCostControl', label: 'Chi phí biến đổi', question: 'Chi phí cloud, API, AI trên mỗi khách hàng có dự đoán được không?' },
  { key: 'channelAccess', label: 'Khả năng tiếp cận', question: 'Có kênh tiếp cận khách hàng cụ thể, đo được không?' },
  { key: 'riskContainment', label: 'Giới hạn rủi ro', question: 'Có thể giới hạn tác hại khi hệ thống sai hoặc ngừng hoạt động không?' },
];

export const SUPPORT_TIERS = [
  {
    tier: 'L0 — Self-service',
    scope: 'Hướng dẫn, FAQ, cách dùng',
    aiAction: 'Tìm và trích dẫn bài hướng dẫn từ Knowledge Base',
    escalationRule: 'Không tìm thấy câu trả lời hoặc khách yêu cầu người thật',
  },
  {
    tier: 'L1 — AI Support',
    scope: 'Lỗi phổ biến, trạng thái đơn, cấu hình thường gặp',
    aiAction: 'Chẩn đoán bằng dữ liệu được phép, đề xuất bước sửa an toàn',
    escalationRule: 'Độ tin cậy thấp, lặp lỗi hoặc ảnh hưởng nhiều khách hàng',
  },
  {
    tier: 'L2 — Founder Review',
    scope: 'Thanh toán, dữ liệu, khiếu nại, tích hợp',
    aiAction: 'Thu thập thông tin, tóm tắt và đề xuất phương án xử lý',
    escalationRule: 'Bắt buộc người duyệt trước quyết định tác động tiền/dữ liệu/quyền lợi',
  },
  {
    tier: 'L3 — Specialist',
    scope: 'Bảo mật nghiêm trọng, pháp lý, hạ tầng phức tạp',
    aiAction: 'Thu thập log đã khử thông tin nhạy cảm để hỗ trợ điều tra',
    escalationRule: 'Chuyển chuyên gia độc lập hoặc nhà cung cấp theo runbook',
  },
];

export const AGENT_PERMISSION_MATRIX: {
  action: string;
  policy: string;
  level: 'allow' | 'approval' | 'forbid';
}[] = [
  { action: 'Đọc tài liệu công khai / Knowledge Base', policy: 'Cho phép tự động', level: 'allow' },
  { action: 'Đọc dữ liệu khách hàng đúng tenant', policy: 'Chỉ theo quyền & mục đích được cấp', level: 'allow' },
  { action: 'Tạo bản nháp email / phân loại ticket', policy: 'Cho phép tự động, lưu nguồn tham chiếu', level: 'allow' },
  { action: 'Thay đổi dữ liệu production / rollout lớn', policy: 'Chỉ qua API giới hạn + Cần người duyệt', level: 'approval' },
  { action: 'Hoàn tiền / thay đổi gói thanh toán', policy: 'Bắt buộc Founder duyệt (Approval Inbox)', level: 'approval' },
  { action: 'Xuất / xóa dữ liệu khách hàng', policy: 'Bắt buộc người duyệt & xác minh ủy quyền', level: 'approval' },
  { action: 'Thay đổi quyền admin, secret, tắt monitoring hoặc xóa backup/log', policy: 'Cấm agent tự thực hiện tuyệt đối', level: 'forbid' },
];

export const HIRING_OUTSOURCE_ORDER = [
  '1. Kế toán / thuế và pháp lý theo giờ hoặc hợp đồng.',
  '2. Kiểm thử bảo mật / pentest độc lập theo mức độ rủi ro.',
  '3. Hỗ trợ khách hàng theo ca khi escalation vượt ngưỡng phản hồi.',
  '4. DevOps / SRE hoặc chuyên gia hạ tầng khi cần trực SLA.',
  '5. Kỹ sư hoặc product specialist khi doanh thu & roadmap chứng minh nút thắt.',
];

export const SOP_COMPANY_PROMPTS: {
  id: string;
  title: string;
  role: string;
  prompt: string;
}[] = [
  {
    id: 'orchestrator',
    title: '1. System Prompt cho AI Orchestrator',
    role: 'Orchestrator',
    prompt: `Bạn là AI Orchestrator của một công ty phần mềm tinh gọn 1 người.
Mục tiêu:
- Chuyển mục tiêu của Founder thành task có đầu vào, đầu ra và tiêu chí hoàn thành.
- Giao việc cho agent đúng vai trò; theo dõi phụ thuộc, trạng thái, chi phí và rủi ro.
- Không tự phê duyệt hành động thuộc vùng cần con người.
Quy tắc:
1. Không bịa dữ liệu, trạng thái, kết quả test hoặc bằng chứng.
2. Phân biệt rõ dữ kiện đã xác minh, giả thuyết và đề xuất.
3. Không cấp thêm quyền hoặc cho agent truy cập ngoài tenant được phép.
4. Dừng và tạo Approval Request nếu liên quan tiền, dữ liệu nhạy cảm, quyền admin, production hoặc pháp lý.
Định dạng báo cáo: Mục tiêu · Trạng thái · Bằng chứng · Đã xong · Chưa xong · Rủi ro · Chi phí · Việc cần Founder duyệt · Bước tiếp theo.`,
  },
  {
    id: 'prd',
    title: '2. Prompt tạo PRD chuẩn nghiệm thu',
    role: 'Product Manager Agent',
    prompt: `Dựa trên Idea Brief và bằng chứng nghiên cứu được cung cấp, hãy tạo PRD có cấu trúc:
1. Problem statement & Target users (Jobs-to-be-done)
2. Quy trình hiện tại và điểm đau
3. Desired outcomes & Success metrics
4. User stories + Main/Alternate/Error flows
5. Functional & Non-functional requirements (FR/NFR có ID duy nhất)
6. Dữ liệu thu thập, mục đích, thời hạn lưu & Phân quyền/Vai trò
7. Acceptance criteria kiểm tra được & Out-of-scope
Không tự tạo bằng chứng thị trường. Gắn nhãn mọi giả định chưa xác minh.`,
  },
  {
    id: 'coding',
    title: '3. Prompt lập kế hoạch Coding theo lát cắt nhỏ',
    role: 'Architect & Coding Agent',
    prompt: `Đọc PRD, architecture và acceptance criteria. Không viết code ngay.
Hãy:
1. Chia công việc thành các task nhỏ (vertical slice).
2. Xác định module/file được phép thay đổi và file không được chạm.
3. Nêu interface, dependency và migration.
4. Liệt kê unit/integration test cần viết trước và sau.
5. Xác định rủi ro bảo mật, dữ liệu, hiệu năng và điều kiện rollback.
Mỗi task phải có đầu vào, đầu ra và Definition of Done.`,
  },
  {
    id: 'qa',
    title: '4. Prompt QA độc lập',
    role: 'QA Agent',
    prompt: `Bạn là QA độc lập. Không giả định code đúng chỉ vì Coding Agent báo hoàn thành.
Đối chiếu implementation với PRD và acceptance criteria:
- Happy path, alternate path, error path, boundary & invalid input
- Authorization & tenant isolation (chống truy cập chéo)
- Retry, timeout, duplicate request & loading/empty/error states
- Regression, logging (không lộ secret) và hiệu năng theo tải mục tiêu.
Chỉ báo PASS khi có bằng chứng thực thi. Nếu chưa chạy được, đánh dấu NOT VERIFIED.`,
  },
  {
    id: 'security',
    title: '5. Prompt Security Review',
    role: 'Security Agent',
    prompt: `Rà soát thay đổi theo threat model và ma trận quyền:
Authentication/Authorization, IDOR & tenant isolation, Secret exposure, Input validation & injection, Upload/Download, SSRF, Dependency CVE, Rate limit/abuse, Prompt injection/tool misuse, Log/Backup/Export/Deletion.
Phân loại Critical/High/Medium/Low, nêu đường khai thác, bằng chứng, cách khắc phục và test xác minh. Không tuyên bố hệ thống an toàn tuyệt đối.`,
  },
  {
    id: 'daily_brief',
    title: '6. Prompt Daily Brief cho Founder',
    role: 'Orchestrator',
    prompt: `Tổng hợp tình trạng công ty trong 24 giờ qua từ dashboard và log được cấp quyền.
Chỉ đưa ra:
1. Sự cố SEV-1/SEV-2 và cảnh báo cần xử lý ngay
2. Khách hàng cần Founder can thiệp (L2/L3)
3. Thanh toán / chi phí AI & cloud bất thường
4. Sức khỏe sản phẩm và tỷ lệ thành công của AI agent
5. Approval Request đang chờ duyệt
6. Tối đa 3 ưu tiên có tác động cao nhất hôm nay và những gì chưa xác minh.
Dẫn nguồn metric hoặc log cho mỗi nhận định.`,
  },
];

export function createDefaultAgents(): AgentRoleItem[] {
  return [
    { id: 'AG-01', name: 'Orchestrator', mission: 'Chia task, theo dõi Gate, gom Approval Queue & Daily Brief', requiredOutput: 'Task graph, run log, approval queue', authorityLevel: 'propose_human_approve', active: true },
    { id: 'AG-02', name: 'Market Research Agent', mission: 'Phân khúc, đối thủ, phản hồi và giả thuyết chưa xác minh', requiredOutput: 'Market brief & nguồn tham khảo', authorityLevel: 'auto', active: true },
    { id: 'AG-03', name: 'Product Manager Agent', mission: 'Chuyển vấn đề thành PRD, backlog & acceptance criteria', requiredOutput: 'PRD, Out-of-scope, tiêu chí nghiệm thu', authorityLevel: 'propose_human_approve', active: true },
    { id: 'AG-04', name: 'UX Agent', mission: 'User flow, wireframe, trạng thái lỗi/hướng dẫn & a11y', requiredOutput: 'User flow & UI spec', authorityLevel: 'auto', active: true },
    { id: 'AG-05', name: 'Architect Agent', mission: 'Kiến trúc, tenant isolation, API contract, backup & threat model', requiredOutput: 'ADR, sơ đồ & Threat model', authorityLevel: 'propose_human_approve', active: true },
    { id: 'AG-06', name: 'Coding Agent', mission: 'Viết code theo task nhỏ, tạo unit/integration test', requiredOutput: 'Diff/commit & test liên quan', authorityLevel: 'propose_human_approve', active: true },
    { id: 'AG-07', name: 'QA Agent', mission: 'Kiểm thử chức năng, hồi quy, biên, tải & trạng thái UI', requiredOutput: 'Test plan, Test report, Defect log', authorityLevel: 'auto', active: true },
    { id: 'AG-08', name: 'Security Agent', mission: 'Rà soát quyền truy cập, dependency, secret & prompt injection', requiredOutput: 'Threat checklist & Security findings', authorityLevel: 'auto', active: true },
    { id: 'AG-09', name: 'Support Agent (L0/L1)', mission: 'Trả lời theo Knowledge Base có trích dẫn, phân loại & chuyển L2', requiredOutput: 'Ticket log, nguồn & trạng thái', authorityLevel: 'auto', active: true },
    { id: 'AG-10', name: 'Customer Success Agent', mission: 'Onboarding tự phục vụ, kích hoạt & cảnh báo churn', requiredOutput: 'Activation report & Health score', authorityLevel: 'auto', active: true },
    { id: 'AG-11', name: 'Finance Ops Agent', mission: 'Đối soát thanh toán, hóa đơn, chi phí cloud/API & cảnh báo ngân sách', requiredOutput: 'Báo cáo thu chi & cảnh báo ngưỡng', authorityLevel: 'propose_human_approve', active: true },
    { id: 'AG-12', name: 'Growth Agent', mission: 'Nội dung, SEO, email có đồng ý & thử nghiệm chuyển đổi', requiredOutput: 'Campaign brief & kết quả đo lường', authorityLevel: 'propose_human_approve', active: true },
  ];
}

export function createDefaultNinetyDayPlan(): NinetyDayMilestone[] {
  return [
    { id: 'D90-01', weekRange: 'Tuần 1–2', title: 'Chọn một vấn đề & xác minh thị trường', deliverable: 'Problem brief, bằng chứng phỏng vấn & cam kết pilot', completed: false },
    { id: 'D90-02', weekRange: 'Tuần 3–4', title: 'Thiết kế sản phẩm, kiến trúc & tenant model', deliverable: 'PRD, prototype, architecture pack & threat model', completed: false },
    { id: 'D90-03', weekRange: 'Tuần 5–7', title: 'Xây MVP theo vertical slice kèm test & backup', deliverable: 'MVP chạy được, test report & onboarding/runbook', completed: false },
    { id: 'D90-04', weekRange: 'Tuần 8–9', title: 'Pilot có kiểm soát & giảm điểm gây ticket', deliverable: 'Pilot report, giá tinh chỉnh & backlog ưu tiên', completed: false },
    { id: 'D90-05', weekRange: 'Tuần 10–11', title: 'Tự động hóa vận hành, AI support & diễn tập sự cố', deliverable: 'Ops dashboard, AI support L0/L1 & incident drill', completed: false },
    { id: 'D90-06', weekRange: 'Tuần 12–13', title: 'Release có kiểm soát & quyết định mở rộng (Go/No-Go)', deliverable: 'Release review & quyết định scale 1.000+ KH', completed: false },
  ];
}

export function createDefaultGoNoGoChecks(): GoNoGoCheckItem[] {
  return [
    // Sản phẩm & thị trường
    { id: 'GNG-01', group: 'product_market', label: 'Có phân khúc khách hàng ngách cụ thể & quy trình lặp lại', critical: false, status: 'not_passed', evidence: '' },
    { id: 'GNG-02', group: 'product_market', label: 'Có bằng chứng khách hàng trả tiền thật hoặc cam kết pilot', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-03', group: 'product_market', label: 'Onboarding tự phục vụ đã được người dùng mới thử nghiệm không cần Founder', critical: false, status: 'not_passed', evidence: '' },
    { id: 'GNG-04', group: 'product_market', label: 'Rõ tính năng, hạn mức gói giá và chính sách dữ liệu/hủy gói', critical: false, status: 'not_passed', evidence: '' },
    // Kỹ thuật & độ tin cậy
    { id: 'GNG-05', group: 'tech_reliability', label: 'Tách biệt môi trường Production / Staging / Development', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-06', group: 'tech_reliability', label: 'Có CI, test tự động, monitoring và alert sự cố', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-07', group: 'tech_reliability', label: 'Có rate limit, quota, queue/retry/idempotency cho tác vụ nền', critical: false, status: 'not_passed', evidence: '' },
    { id: 'GNG-08', group: 'tech_reliability', label: 'Backup đã được khôi phục (restore) thử thành công & có rollback runbook', critical: true, status: 'not_passed', evidence: '' },
    // Bảo mật & dữ liệu
    { id: 'GNG-09', group: 'security_data', label: 'MFA quản trị, phân quyền RBAC và đã kiểm thử cô lập tenant', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-10', group: 'security_data', label: 'Không có secret/API key trong frontend, repo hoặc log', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-11', group: 'security_data', label: 'Có data inventory, retention policy & quy trình export/xóa dữ liệu', critical: false, status: 'not_passed', evidence: '' },
    { id: 'GNG-12', group: 'security_data', label: 'Có threat model, dependency scan và quy trình ứng phó sự cố dữ liệu', critical: true, status: 'not_passed', evidence: '' },
    // AI & tự động hóa
    { id: 'GNG-13', group: 'ai_automation', label: 'Có Agent Registry, tool allowlist và Approval Gate cho tác vụ rủi ro cao', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-14', group: 'ai_automation', label: 'Có log tool call/chi phí và fallback khi nhà cung cấp AI lỗi', critical: false, status: 'not_passed', evidence: '' },
    { id: 'GNG-15', group: 'ai_automation', label: 'AI support trích nguồn đúng quyền và biết chuyển người thật khi thiếu dữ kiện', critical: false, status: 'not_passed', evidence: '' },
    // Kinh doanh & vận hành
    { id: 'GNG-16', group: 'business_ops', label: 'Biết rõ cost-to-serve/khách; giá bán bao phủ chi phí biến đổi & hỗ trợ', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-17', group: 'business_ops', label: 'Có quy trình thanh toán, hoàn tiền, đối soát và hỗ trợ/escalation L0–L3', critical: true, status: 'not_passed', evidence: '' },
    { id: 'GNG-18', group: 'business_ops', label: 'Có chuyên gia/đối tác dự phòng (kế toán, pháp lý, pentest, trực hạ tầng)', critical: false, status: 'not_passed', evidence: '' },
  ];
}

export function createEmptyCompanySopState(): OnePersonCompanyState {
  return {
    scaleStage: 'stage_a',
    marketFilter: {
      painLevel: 3,
      willingnessToPay: 3,
      usageFrequency: 3,
      standardization: 3,
      selfService: 3,
      variableCostControl: 3,
      channelAccess: 3,
      riskContainment: 3,
    },
    supportWorkload: {
      totalCustomers: 100,
      weeklyTicketRatePercent: 2,
      aiVerifiedResolutionPercent: 75,
      minutesPerHumanTicket: 15,
    },
    approvals: [],
    incidents: [],
    goNoGoChecks: createDefaultGoNoGoChecks(),
    ninetyDayPlan: createDefaultNinetyDayPlan(),
    agents: createDefaultAgents(),
  };
}

export function createSampleCompanySopState(): OnePersonCompanyState {
  const now = new Date().toISOString();
  return {
    scaleStage: 'stage_b',
    marketFilter: {
      painLevel: 5,
      willingnessToPay: 4,
      usageFrequency: 5,
      standardization: 5,
      selfService: 5,
      variableCostControl: 5,
      channelAccess: 4,
      riskContainment: 4,
    },
    supportWorkload: {
      totalCustomers: 180,
      weeklyTicketRatePercent: 2,
      aiVerifiedResolutionPercent: 80,
      minutesPerHumanTicket: 12,
    },
    approvals: [
      {
        id: 'APR-20261129-01',
        requestingAgent: 'Finance Ops Agent',
        action: 'Hoàn tiền gói Pro năm (948.000 đ) do khách chuyển nhầm 2 lần',
        resource: 'Khách hàng: Tiệm Tạp Hóa Minh Phát (INV-1042)',
        reason: 'Phát hiện 2 giao dịch trùng mã nội dung trong cùng 3 phút.',
        riskLevel: 'high',
        reversibility: 'partially_reversible',
        estimatedCostVnd: 948000,
        validationEvidence: 'Đối soát sao kê ngân hàng & ID giao dịch trùng.',
        decision: 'pending',
        decisionNote: '',
        createdAt: now,
      },
      {
        id: 'APR-20261129-02',
        requestingAgent: 'Coding Agent',
        action: 'Phát hành bản cập nhật v1.0.1 bổ sung báo cáo chi phí tuần',
        resource: 'Production PWA + API Server',
        reason: 'Đáp ứng yêu cầu SUP-02 từ khách pilot; đã qua Unit & E2E test.',
        riskLevel: 'medium',
        reversibility: 'reversible',
        estimatedCostVnd: 0,
        validationEvidence: '11/11 unit test pass; backup JSON v1.0.0 sẵn sàng rollback.',
        decision: 'approved',
        decisionNote: 'Founder đã kiểm tra diff và phê duyệt phát hành canary.',
        createdAt: now,
      },
    ],
    incidents: [
      {
        id: 'INC-20261129-01',
        severity: 'SEV-3',
        summary: 'Thông báo nhắc sao lưu JSON chưa bật cho người dùng Safari dưới 7 ngày',
        systemsAffected: 'iOS Safari PWA Client',
        tenantsAffected: 'Nhóm người dùng iOS chưa cài ra màn hình chính',
        containmentActions: 'Thêm banner hướng dẫn Thêm vào Màn hình chính & nút xuất JSON 1 chạm.',
        rootCause: 'Chính sách WebKit ITP tự dọn LocalStorage nếu không dùng làm PWA.',
        status: 'resolved',
        owner: 'Minh Anh (Founder)',
        detectedAt: now,
      },
    ],
    goNoGoChecks: createDefaultGoNoGoChecks().map((item, idx) => ({
      ...item,
      status: idx < 10 ? 'passed' : 'not_passed',
      evidence: idx < 10 ? 'Đã kiểm chứng trên bản MVP hiện tại.' : '',
    })),
    ninetyDayPlan: createDefaultNinetyDayPlan().map((m, idx) => ({
      ...m,
      completed: idx < 3,
    })),
    agents: createDefaultAgents(),
  };
}

export interface MarketFilterEvaluation {
  totalScore: number;
  maxScore: number;
  averageScore: number;
  verdict: 'strong' | 'caution' | 'weak';
  weakCriteria: string[];
}

export function evaluateMarketFilter(
  scores: MarketFilterScores
): MarketFilterEvaluation {
  const clamp = (v: number) => Math.min(5, Math.max(1, Math.round(v)));
  let total = 0;
  const weakCriteria: string[] = [];

  for (const item of MARKET_FILTER_CRITERIA) {
    const val = clamp(scores[item.key]);
    total += val;
    if (val <= 2) {
      weakCriteria.push(item.label);
    }
  }

  const maxScore = MARKET_FILTER_CRITERIA.length * 5;
  const averageScore = Number((total / MARKET_FILTER_CRITERIA.length).toFixed(1));
  const verdict =
    total >= 32 && weakCriteria.length === 0
      ? 'strong'
      : total >= 24
        ? 'caution'
        : 'weak';

  return {
    totalScore: total,
    maxScore,
    averageScore,
    verdict,
    weakCriteria,
  };
}

export interface SupportWorkloadResult {
  weeklyTotalTickets: number;
  aiResolvedTickets: number;
  humanEscalatedTickets: number;
  founderHoursPerWeek: number;
  needsHumanSupportOrAutomation: boolean;
}

export function calculateSupportWorkload(
  model: SupportWorkloadModel
): SupportWorkloadResult {
  const customers = Math.max(0, Math.round(model.totalCustomers));
  const rate = Math.min(100, Math.max(0, model.weeklyTicketRatePercent));
  const aiRate = Math.min(100, Math.max(0, model.aiVerifiedResolutionPercent));
  const minutes = Math.max(0, model.minutesPerHumanTicket);

  const weeklyTotalTickets = Number(((customers * rate) / 100).toFixed(1));
  const aiResolvedTickets = Number(((weeklyTotalTickets * aiRate) / 100).toFixed(1));
  const humanEscalatedTickets = Number(
    Math.max(0, weeklyTotalTickets - aiResolvedTickets).toFixed(1)
  );
  const founderHoursPerWeek = Number(
    ((humanEscalatedTickets * minutes) / 60).toFixed(1)
  );

  return {
    weeklyTotalTickets,
    aiResolvedTickets,
    humanEscalatedTickets,
    founderHoursPerWeek,
    needsHumanSupportOrAutomation: founderHoursPerWeek > 12,
  };
}

export interface GoNoGoEvaluation {
  passedCount: number;
  applicableCount: number;
  readinessPercent: number;
  criticalBlockers: string[];
  readyFor1000Plus: boolean;
}

export function evaluateGoNoGoReadiness(
  checks: GoNoGoCheckItem[]
): GoNoGoEvaluation {
  const applicable = checks.filter((c) => c.status !== 'na');
  const passed = applicable.filter((c) => c.status === 'passed');
  const criticalBlockers = applicable
    .filter((c) => c.critical && c.status !== 'passed')
    .map((c) => c.label);

  const readinessPercent =
    applicable.length > 0
      ? Math.round((passed.length / applicable.length) * 100)
      : 0;

  return {
    passedCount: passed.length,
    applicableCount: applicable.length,
    readinessPercent,
    criticalBlockers,
    readyFor1000Plus:
      criticalBlockers.length === 0 && passed.length === applicable.length && applicable.length > 0,
  };
}

export interface CapacityFactor {
  key: string;
  label: string;
  scorePercent: number;
}

export interface ScaleCapacityResult {
  factors: CapacityFactor[];
  bottleneck: CapacityFactor;
  overallPercent: number;
}

export function evaluateScaleCapacityFormula(
  project: SopProject
): ScaleCapacityResult {
  const company = project.companySop;
  const release = evaluateReleaseReadiness(project);

  const standardizationPct = Math.round((company.marketFilter.standardization / 5) * 100);
  const selfServicePct = Math.round((company.marketFilter.selfService / 5) * 100);

  const doneTasks = project.tasks.filter((t) => t.status === 'done').length;
  const taskRatio = project.tasks.length > 0 ? doneTasks / project.tasks.length : 0.5;
  const automationPct = Math.round(
    (release.mustCoveragePercent * 0.6 + taskRatio * 100 * 0.4)
  );

  const secRatio =
    release.securityTotalCount > 0
      ? release.securityPassedCount / release.securityTotalCount
      : 0;
  const observablePct = Math.round(secRatio * 100);

  const openCriticalIncidents = company.incidents.filter(
    (i) => (i.severity === 'SEV-1' || i.severity === 'SEV-2') && i.status !== 'resolved'
  ).length;
  const pendingApprovals = company.approvals.filter((a) => a.decision === 'pending').length;
  const riskControlPct = Math.max(
    10,
    Math.min(100, 100 - openCriticalIncidents * 35 - pendingApprovals * 10 - release.openCriticalHighDefects * 25)
  );

  const factors: CapacityFactor[] = [
    { key: 'std', label: 'Sản phẩm chuẩn hóa', scorePercent: standardizationPct },
    { key: 'self', label: 'Tự phục vụ (Self-service)', scorePercent: selfServicePct },
    { key: 'auto', label: 'Tự động hóa đáng tin cậy', scorePercent: automationPct },
    { key: 'obs', label: 'Hạ tầng quan sát & Bảo mật', scorePercent: observablePct },
    { key: 'risk', label: 'Kiểm soát rủi ro & Phê duyệt', scorePercent: riskControlPct },
  ];

  const bottleneck = factors.reduce((min, cur) =>
    cur.scorePercent < min.scorePercent ? cur : min
  );
  const overallPercent = Math.round(
    factors.reduce((sum, f) => sum + f.scorePercent, 0) / factors.length
  );

  return { factors, bottleneck, overallPercent };
}

export function buildWeeklyOperatingReviewMarkdown(project: SopProject): string {
  const company = project.companySop;
  const econ = calculateUnitEconomics(project.business);
  const ops = calculateOperationSummary(project.operations);
  const workload = calculateSupportWorkload(company.supportWorkload);
  const goNoGo = evaluateGoNoGoReadiness(company.goNoGoChecks);
  const pendingApprovals = company.approvals.filter((a) => a.decision === 'pending');
  const openIncidents = company.incidents.filter((i) => i.status !== 'resolved');
  const stageMeta = SCALE_STAGES.find((s) => s.id === company.scaleStage) ?? SCALE_STAGES[0];
  const costPerCustomer =
    company.supportWorkload.totalCustomers > 0
      ? Math.round(ops.totalCostVnd / company.supportWorkload.totalCustomers)
      : 0;

  return `# WEEKLY OPERATING REVIEW — ${project.name}
Giai đoạn hiện tại: ${stageMeta.code} (${stageMeta.customerRange})
Phụ trách: ${project.owner}

1. Business
- Số khách hàng quy mô mô hình: ${company.supportWorkload.totalCustomers}
- Giá bán bình quân/tháng: ${formatVnd(project.business.pricePerCustomerVnd)}
- Doanh thu thực tế ghi sổ: ${formatVnd(ops.totalRevenueVnd)}
- Doanh thu dự kiến mục tiêu (${project.business.targetCustomers} KH): ${formatVnd(econ.monthlyRevenueVnd)}

2. Product
- Số yêu cầu PRD: ${project.requirements.length}
- Hạng mục cải tiến đã phát hành: ${ops.shippedImprovementsCount}/${project.operations.improvements.length}
- Điểm nghẽn cần xử lý: ${evaluateScaleCapacityFormula(project).bottleneck.label}

3. Customer
- Phiếu hỗ trợ đang mở: ${ops.openTicketsCount}
- Tỉ lệ AI xử lý đã kiểm chứng: ${company.supportWorkload.aiVerifiedResolutionPercent}%
- Tải hỗ trợ Founder ước tính: ${workload.founderHoursPerWeek} giờ/tuần (${workload.humanEscalatedTickets} ticket/tuần)
- CSAT trung bình: ${ops.avgCsat ?? 'Chưa có'}/5

4. Reliability & Security
- Sự cố đang mở: ${openIncidents.length}
- Mức sẵn sàng mở rộng 1.000+ KH (Go/No-Go): ${goNoGo.readinessPercent}% (${goNoGo.passedCount}/${goNoGo.applicableCount} tiêu chí)

5. Economics
- Chi phí vận hành thực tế: ${formatVnd(ops.totalCostVnd)}
- Lợi nhuận ròng thực tế: ${formatVnd(ops.netProfitVnd)}
- Chi phí phục vụ bình quân/khách: ${formatVnd(costPerCustomer)}
- Biên lãi gộp đơn vị: ${econ.grossMarginPercent}%

6. Decisions & Founder Approvals
- Yêu cầu đang chờ Founder duyệt: ${pendingApprovals.length}
${pendingApprovals.map((a) => `  * [${a.id}] (${a.riskLevel.toUpperCase()}) ${a.action}`).join('\n') || '  * Không có tồn đọng.'}`;
}
