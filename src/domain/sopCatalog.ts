import type {
  BusinessBuilderState,
  GateDefinition,
  GrowthOperationState,
  SecurityCheckItem,
  SopProject,
  TargetPlatform,
} from '../types/sop';
import {
  createEmptyCompanySopState,
  createSampleCompanySopState,
} from './onePersonCompany';

export function createEmptyBusinessState(): BusinessBuilderState {
  return {
    targetSegment: '',
    customerPain: '',
    marketSizeNote: '',
    uniqueValueProp: '',
    revenueModel: 'subscription',
    pricePerCustomerVnd: 99000,
    variableCostPerCustomerVnd: 9000,
    fixedCostMonthlyVnd: 5000000,
    cacVnd: 150000,
    targetCustomers: 100,
    competitors: [],
  };
}

export function createEmptyOperationState(): GrowthOperationState {
  return {
    tickets: [],
    ledger: [],
    improvements: [],
  };
}

export const CORE_COMPETENCIES = [
  {
    id: 'problem',
    title: '1. Tư duy vấn đề (Problem thinking)',
    question: 'Vấn đề nào cần giải quyết, cho ai, vì sao?',
    evidence: 'Problem brief, giả định, bằng chứng',
    gateIds: [0, 1],
  },
  {
    id: 'system',
    title: '2. Tư duy hệ thống (System thinking)',
    question: 'Các thành phần, luồng, trạng thái, phụ thuộc và lỗi liên kết ra sao?',
    evidence: 'Flow, state diagram, dependency map',
    gateIds: [3],
  },
  {
    id: 'product',
    title: '3. Thiết kế giải pháp & sản phẩm',
    question: 'Cần làm gì, không làm gì, và thế nào là đạt?',
    evidence: 'PRD, user stories, acceptance criteria, wireframe',
    gateIds: [2, 4],
  },
  {
    id: 'ai',
    title: '4. Điều phối AI (AI orchestration)',
    question: 'Giao việc, cung cấp context, chia nhỏ và điều phối AI thế nào?',
    evidence: 'Task plan, context pack, build logs',
    gateIds: [5, 6],
  },
  {
    id: 'verify',
    title: '5. Kiểm định (Verification)',
    question: 'Làm sao chứng minh ứng dụng đúng và đủ an toàn?',
    evidence: 'Test plan, kết quả test, security checklist',
    gateIds: [7, 8, 9],
  },
  {
    id: 'delivery',
    title: '6. Làm chủ & phát hành (Ownership)',
    question: 'Làm sao triển khai, theo dõi, khôi phục và cải tiến?',
    evidence: 'Release, version, changelog, feedback backlog',
    gateIds: [10, 11],
  },
];

export const WEEKLY_ROADMAP = [
  { week: 'Tuần 1', focus: 'Problem thinking', gateRange: 'Gate 0 – 1', deliverable: 'Idea Brief + Problem Discovery' },
  { week: 'Tuần 2', focus: 'Product & requirements', gateRange: 'Gate 2', deliverable: 'PRD có ID & tiêu chí kiểm tra' },
  { week: 'Tuần 3', focus: 'System thinking', gateRange: 'Gate 3', deliverable: 'System Model & Failure Modes' },
  { week: 'Tuần 4', focus: 'Architecture & UX', gateRange: 'Gate 4', deliverable: 'Architecture + UX Spec + ADR' },
  { week: 'Tuần 5', focus: 'AI orchestration & build', gateRange: 'Gate 5 – 6', deliverable: 'MVP chạy được + Build log' },
  { week: 'Tuần 6', focus: 'Testing & debugging', gateRange: 'Gate 7 – 8', deliverable: 'Test report, Defect log, Regression' },
  { week: 'Tuần 7', focus: 'Security & quality', gateRange: 'Gate 9', deliverable: 'Security & Quality Review' },
  { week: 'Tuần 8', focus: 'Release & ownership', gateRange: 'Gate 10 – 11', deliverable: 'Release v1.0 & Feedback Backlog' },
];

export const GATE_DEFINITIONS: GateDefinition[] = [
  {
    id: 0,
    code: 'Gate 0',
    title: 'Tiếp nhận ý tưởng (Idea intake)',
    shortTitle: 'Tiếp nhận ý tưởng',
    weekRef: 'Tuần 1',
    competencyId: 'problem',
    goal: 'Ghi lại ý tưởng và xác định bối cảnh, không vội viết code.',
    ownerRole: 'Product Owner + AI hỗ trợ phỏng vấn',
    deliverableFile: 'docs/01_idea_brief.md',
    steps: [
      'Ghi nguyên văn ý tưởng ban đầu.',
      'AI đặt câu hỏi làm rõ từng nhóm ngắn; không tự lấp chỗ trống bằng giả định.',
      'Ghi người dùng, môi trường sử dụng, mục tiêu, hạn chế, mức ưu tiên.',
      'Liệt kê điều đã biết, điều chưa biết và giả định.',
      'Xác định cách kiểm chứng nhu cầu: quan sát, phỏng vấn, dữ liệu, thử nghiệm nhỏ.',
    ],
    promptTemplate:
      'Bạn là chuyên gia khám phá sản phẩm. Đừng thiết kế hoặc viết code vội. Hãy giúp tôi làm rõ ý tưởng này. Phân tách thông tin thành: dữ kiện, giả định, câu hỏi chưa trả lời, nhóm người dùng, vấn đề, hậu quả hiện tại, mục tiêu và cách kiểm chứng. Hãy hỏi những câu quan trọng nhất trước, không tự suy diễn.',
    defaultChecklist: [
      'Đã ghi nguyên văn ý tưởng và bối cảnh sử dụng thực tế',
      'Đã xác định rõ nhóm người dùng mục tiêu',
      'Đã tách riêng dữ kiện, câu hỏi mở và danh sách giả định',
      'Đã có kế hoạch kiểm chứng nhu cầu thực tế',
    ],
  },
  {
    id: 1,
    code: 'Gate 1',
    title: 'Xác định đúng vấn đề (Problem discovery)',
    shortTitle: 'Khám phá vấn đề',
    weekRef: 'Tuần 1',
    competencyId: 'problem',
    goal: 'Tránh xây một giải pháp cho vấn đề chưa được hiểu đúng.',
    ownerRole: 'Product Owner / Business Analyst',
    deliverableFile: 'docs/02_problem_discovery.md',
    steps: [
      'Mô tả quy trình hiện tại (As-Is).',
      'Xác định điểm đau, nguyên nhân, tần suất, tác động.',
      'Phân biệt triệu chứng và nguyên nhân gốc.',
      'Xác định giải pháp hiện có và lý do chưa đủ.',
      'Đề xuất nhiều phương án, kể cả phương án không cần phần mềm.',
      'Viết Problem Statement và chỉ số thành công quan sát được.',
    ],
    promptTemplate:
      'Dựa trên Idea Brief, phân tích quy trình As-Is, vấn đề, nguyên nhân gốc có thể có, tác động, giải pháp hiện tại, các phương án thay thế và rủi ro. Không khẳng định nguyên nhân khi chưa có bằng chứng. Đề xuất các cách kiểm chứng rẻ nhất. Cuối cùng viết Problem Statement và success metrics.',
    defaultChecklist: [
      'Đã mô tả quy trình hiện tại (As-Is) và điểm đau chính',
      'Đã xem xét ít nhất 1 phương án thay thế không cần viết phần mềm mới',
      'Đã có tuyên bố vấn đề (Problem Statement) rõ ràng',
      'Đã định nghĩa chỉ số thành công (Success Metrics) đo được',
    ],
  },
  {
    id: 2,
    code: 'Gate 2',
    title: 'Phạm vi & yêu cầu (Scope & requirements)',
    shortTitle: 'Phạm vi & PRD',
    weekRef: 'Tuần 2',
    competencyId: 'product',
    goal: 'Xác định rõ chức năng, giới hạn MVP và tiêu chí nghiệm thu kiểm tra được.',
    ownerRole: 'Product Manager / Product Owner',
    deliverableFile: 'docs/03_PRD.md',
    steps: [
      'Xác định người dùng và vai trò truy cập.',
      'Viết user stories/use cases và phân loại MoSCoW (Must/Should/Could/Won\'t).',
      'Viết yêu cầu chức năng (FR) và phi chức năng (NFR) có mã định danh duy nhất.',
      'Viết Acceptance Criteria ở dạng kiểm tra được.',
      'Khóa phạm vi MVP và liệt kê rõ phần Out-of-Scope.',
    ],
    promptTemplate:
      'Tạo PRD cho dự án. Tách FR/NFR, user stories, MoSCoW, acceptance criteria, MVP, out-of-scope, giả định, phụ thuộc và rủi ro. Mỗi yêu cầu phải có ID duy nhất và cách kiểm tra. Đánh dấu yêu cầu chưa rõ; không tự biến chúng thành quyết định.',
    defaultChecklist: [
      'Mỗi yêu cầu FR/NFR đều có ID duy nhất và mức MoSCoW',
      'Đã có Acceptance Criteria kiểm tra được cho tất cả mục Must',
      'Đã khóa phạm vi MVP và danh sách Out-of-Scope',
      'Đã rà soát các NFR tối thiểu (hiệu năng, bảo mật, offline, chi phí)',
    ],
  },
  {
    id: 3,
    code: 'Gate 3',
    title: 'Mô hình hóa hệ thống (Workflow & system model)',
    shortTitle: 'Mô hình hệ thống',
    weekRef: 'Tuần 3',
    competencyId: 'system',
    goal: 'Nhìn ứng dụng như một hệ thống có luồng, trạng thái, phụ thuộc và đường lỗi.',
    ownerRole: 'System Architect',
    deliverableFile: 'docs/04_system_model.md',
    steps: [
      'Vẽ user journey và workflow (Input -> Process -> Output -> Feedback).',
      'Liệt kê module, trách nhiệm và ranh giới rõ ràng.',
      'Mô hình dữ liệu và các trạng thái quan trọng.',
      'Xác định luồng lỗi: timeout, retry, cancel, empty state và recovery.',
      'Lập dependency map và chính sách lưu trữ dữ liệu.',
    ],
    promptTemplate:
      'Mô hình hóa hệ thống dựa trên PRD. Tạo workflow, module map, state diagram cho các luồng phức tạp, data flow, dependency map và danh sách failure modes. Với mỗi lỗi, nêu cách phát hiện, thông báo, khôi phục và test. Đừng viết code.',
    defaultChecklist: [
      'Đã vẽ luồng nghiệp vụ chính và sơ đồ trạng thái',
      'Đã phân ranh giới module không trùng lặp trách nhiệm',
      'Đã liệt kê failure modes (mất mạng, dữ liệu rỗng, lỗi nhập) và cách khôi phục',
      'Đã lập dependency map (thư viện, API, lưu trữ thiết bị)',
    ],
  },
  {
    id: 4,
    code: 'Gate 4',
    title: 'Kiến trúc & trải nghiệm (Architecture & UX)',
    shortTitle: 'Kiến trúc & UX',
    weekRef: 'Tuần 4',
    competencyId: 'product',
    goal: 'Chọn stack phù hợp quy mô, chi phí, offline và bảo trì trên Web, Local, iOS, Android.',
    ownerRole: 'Principal Architect & UI/UX Designer',
    deliverableFile: 'docs/05_architecture.md',
    steps: [
      'Đề xuất ít nhất 2 phương án kiến trúc và so sánh trade-offs (chi phí, offline, bảo mật).',
      'Chốt stack và ghi Architecture Decision Record (ADR).',
      'Thiết kế danh sách màn hình, trạng thái UI (empty/loading/error) và mobile-first.',
      'Xác định API contract và schema dữ liệu.',
    ],
    promptTemplate:
      'Đề xuất kiến trúc tối giản nhưng bền vững cho MVP. Đưa ra lựa chọn và ít nhất một phương án thay thế, phân tích trade-offs, dependency, dữ liệu, bảo mật, offline, deployment, testability và chi phí. Tạo architecture diagram, API contract nếu cần, UI screen list, ADR. Chưa viết code cho đến khi tôi xác nhận.',
    defaultChecklist: [
      'Đã so sánh tối thiểu 2 phương án kiến trúc & chi phí vận hành',
      'Đã có ADR ghi nhận quyết định kỹ thuật trọng yếu',
      'Đã thiết kế màn hình cho cả Desktop và Mobile (iPhone/Android)',
      'Kiến trúc và schema đã được Product Owner duyệt trước khi code',
    ],
  },
  {
    id: 5,
    code: 'Gate 5',
    title: 'Lập kế hoạch xây dựng (AI build plan)',
    shortTitle: 'Kế hoạch Build',
    weekRef: 'Tuần 5',
    competencyId: 'ai',
    goal: 'Biến spec thành các task nhỏ, độc lập tương đối và nghiệm thu được.',
    ownerRole: 'Tech Lead / AI Orchestrator',
    deliverableFile: 'docs/07_build_plan.md',
    steps: [
      'Chia module và danh sách task theo thứ tự dependency.',
      'Mỗi task có file phạm vi, phần không được sửa, acceptance criteria và lệnh test.',
      'Chỉ định task có rủi ro cao cần người review bắt buộc.',
      'Thiết lập điểm checkpoint và rollback.',
    ],
    promptTemplate:
      'Chuyển spec đã duyệt thành backlog theo module và dependency. Chia task nhỏ, mỗi task phải hoàn thành và kiểm thử được độc lập khi có thể. Không vượt scope. Nêu file dự kiến thay đổi, acceptance criteria, test và checkpoint. Đề xuất thứ tự build.',
    defaultChecklist: [
      'Các task đã được chia nhỏ theo module và thứ tự phụ thuộc',
      'Mỗi task đều có Acceptance Criteria và phạm vi file không được tự ý sửa',
      'Đã đánh dấu các task rủi ro cao cần con người review trước khi merge',
      'Đã thống nhất quy ước checkpoint/rollback',
    ],
  },
  {
    id: 6,
    code: 'Gate 6',
    title: 'Thực hiện xây dựng theo task (Build)',
    shortTitle: 'Thực thi Build',
    weekRef: 'Tuần 5',
    competencyId: 'ai',
    goal: 'Code từng phần nhỏ với Context Pack chuẩn, kiểm soát diff và test từng bước.',
    ownerRole: 'Full-stack Engineer + AI Copilot',
    deliverableFile: 'docs/06_ux_spec.md',
    steps: [
      'Đọc spec và Context Pack trước khi sửa.',
      'Nêu kế hoạch ngắn trước khi viết code; xin duyệt nếu đổi schema/API.',
      'Thực hiện đúng 1 task, chạy test và review diff.',
      'Lưu checkpoint và cập nhật backlog.',
    ],
    promptTemplate:
      'Thực hiện duy nhất Task [ID] theo spec. Trước khi sửa, đọc các file liên quan và nêu kế hoạch ngắn. Không tự mở rộng scope, không thay đổi API/schema/architecture ngoài task nếu chưa xin duyệt. Sau khi làm, báo file đã sửa, quyết định, test đã chạy, kết quả, lỗi còn lại và cách rollback. Không tuyên bố test pass nếu chưa chạy.',
    defaultChecklist: [
      'Tất cả task MVP đã được thực hiện đúng scope',
      'Logic nghiệp vụ tách khỏi giao diện UI và có unit test',
      'Không có thay đổi schema/API ngoài kế hoạch chưa được duyệt',
      'Đã lưu checkpoint ổn định cho bản dựng MVP',
    ],
  },
  {
    id: 7,
    code: 'Gate 7',
    title: 'Tích hợp liên module (Integration)',
    shortTitle: 'Tích hợp hệ thống',
    weekRef: 'Tuần 6',
    competencyId: 'verify',
    goal: 'Đảm bảo Frontend, Backend, Storage, PWA và đa thiết bị vận hành đồng bộ.',
    ownerRole: 'Integration Engineer / QA',
    deliverableFile: 'docs/08_integration_report.md',
    steps: [
      'Tích hợp theo thứ tự dependency.',
      'Kiểm tra luồng end-to-end chính và các trạng thái loading/empty/error/retry.',
      'Kiểm tra dữ liệu trùng, mất dữ liệu khi reload hoặc offline.',
      'Kiểm tra tương thích trên Web, Local, iPhone Safari và Android Chrome.',
    ],
    promptTemplate:
      'Kiểm tra tích hợp giữa các module dựa trên System Model và code hiện tại. Tập trung vào contract dữ liệu, trạng thái loading/empty/error/offline, xung đột dữ liệu và tương thích iPhone/Android/Web.',
    defaultChecklist: [
      'Các luồng End-to-End cốt lõi chạy thông suốt sau tích hợp',
      'Đã kiểm chứng lưu trữ & khôi phục dữ liệu khi reload / offline',
      'Đã kiểm tra hiển thị responsive trên màn hình điện thoại và máy tính',
      'Đã ghi nhận báo cáo tích hợp và các lỗi phát sinh',
    ],
  },
  {
    id: 8,
    code: 'Gate 8',
    title: 'Kiểm thử & kiểm định (Testing & verification)',
    shortTitle: 'Kiểm thử & Defect',
    weekRef: 'Tuần 6',
    competencyId: 'verify',
    goal: 'Thu thập bằng chứng thực tế chứng minh ứng dụng đạt yêu cầu và xử lý lỗi biên.',
    ownerRole: 'QA/QC Engineer',
    deliverableFile: 'tests/test_plan.md',
    steps: [
      'Lập Test Plan truy vết tới từng Requirement ID.',
      'Kiểm thử Happy Path, Negative Path, Boundary và Recovery.',
      'Ghi nhận Defect Log kèm Steps to Reproduce, Root Cause và Fix.',
      'Chạy lại Regression Test sau khi sửa lỗi; chỉ ghi PASS khi có bằng chứng.',
    ],
    promptTemplate:
      'Dựa trên PRD và code hiện tại, tạo test plan traceable tới requirement ID. Bao gồm happy path, negative, boundary, error handling, recovery, regression và compatibility. Đừng giả định test đã chạy. Tạo test cases có steps và expected results, đồng thời đề xuất test automation phù hợp.',
    defaultChecklist: [
      '100% yêu cầu Must trong PRD đã có Test Case truy vết',
      'Đã chạy thực tế Unit Test và kiểm thử E2E trên trình duyệt',
      'Mọi lỗi mức Critical và High đều đã được xử lý và kiểm tra hồi quy',
      'Không có trạng thái PASS nào được ghi nhận nếu chưa có bằng chứng',
    ],
  },
  {
    id: 9,
    code: 'Gate 9',
    title: 'Rà soát bảo mật, riêng tư & chất lượng',
    shortTitle: 'Bảo mật & Chất lượng',
    weekRef: 'Tuần 7',
    competencyId: 'verify',
    goal: 'Phát hiện rủi ro bảo mật, dữ liệu cá nhân và chất lượng UX trước khi đóng gói phát hành.',
    ownerRole: 'Security & Quality Reviewer',
    deliverableFile: 'docs/09_security_quality_review.md',
    steps: [
      'Kiểm tra không rò rỉ secrets, API key, token trong source hoặc prompt.',
      'Kiểm tra validate input, xử lý lỗi không lộ stack trace.',
      'Kiểm tra quyền riêng tư, sao lưu/khôi phục và rủi ro AI (nếu có).',
      'Hoàn thành Checklist 12 mục bảo mật và 7 mục chất lượng.',
    ],
    promptTemplate:
      'Thực hiện review security/privacy/quality trên code và kiến trúc. Phân tích threat model, input, file handling, secrets, dependencies, permissions, data flow, logs, AI/tool risks, error handling và deployment. Phân loại findings theo severity, chỉ rõ bằng chứng, cách tái hiện và khuyến nghị. Review này không được coi là chứng nhận bảo mật.',
    defaultChecklist: [
      'Không có secrets/password/API key lộ trong frontend hoặc repo',
      'Hoàn thành 12/12 mục Security Checklist hoặc ghi nhận rủi ro chấp nhận',
      'Hoàn thành 7/7 mục Quality Checklist (empty/loading/error/a11y)',
      'Đã có phương án backup và khôi phục dữ liệu người dùng',
    ],
  },
  {
    id: 10,
    code: 'Gate 10',
    title: 'Đóng gói & phát hành (Release & deployment)',
    shortTitle: 'Đóng gói & Phát hành',
    weekRef: 'Tuần 8',
    competencyId: 'delivery',
    goal: 'Đóng gói bản build hoàn chỉnh chạy được trên Web, Local, iPhone, Android và có phương án rollback.',
    ownerRole: 'Release Manager / DevOps',
    deliverableFile: 'docs/10_release_notes.md',
    steps: [
      'Chốt số phiên bản, phạm vi phát hành và Release Notes.',
      'Build từ checkpoint đã duyệt và chạy Smoke Test.',
      'Đóng gói gói triển khai cho Web, Local, iPhone (PWA/iOS) và Android (PWA/APK).',
      'Chuẩn bị sẵn phương án Rollback và tài liệu hướng dẫn sử dụng.',
    ],
    promptTemplate:
      'Kiểm tra điều kiện Release Gate: đối chiếu kết quả test, security review, gói đóng gói cho Web/Local/iOS/Android, release notes và kế hoạch rollback trước khi phát hành v1.0.',
    defaultChecklist: [
      'Release Gate tự động đạt (không còn bug Critical/High mở)',
      'Đã kiểm tra cài đặt PWA / gói đóng gói trên Web, Local, iPhone và Android',
      'Đã viết Release Notes và hướng dẫn sử dụng/cài đặt',
      'Đã xác nhận phiên bản Rollback an toàn khi có sự cố',
    ],
  },
  {
    id: 11,
    code: 'Gate 11',
    title: 'Theo dõi, phản hồi & bảo trì (Maintenance)',
    shortTitle: 'Vận hành & Cải tiến',
    weekRef: 'Tuần 8',
    competencyId: 'delivery',
    goal: 'Thu thập phản hồi thực tế, phân loại vấn đề và cải tiến liên tục theo chu kỳ SOP.',
    ownerRole: 'Product Owner & Maintenance Team',
    deliverableFile: 'docs/11_feedback_backlog.md',
    steps: [
      'Thu thập phản hồi người dùng và ghi nhận lỗi phát sinh có kiểm soát quyền riêng tư.',
      'Phân loại issue: Bug, UX, Feature, Performance, Security.',
      'Cập nhật CHANGELOG.md và lập backlog cho phiên bản tiếp theo.',
      'Đánh giá định kỳ chi phí vận hành, dependency và sao lưu.',
    ],
    promptTemplate:
      'Tổng hợp phản hồi sau phát hành, phân loại mức độ ưu tiên thành Feedback Backlog và đề xuất các cải tiến đưa vào chu kỳ Gate 1–2 tiếp theo.',
    defaultChecklist: [
      'Đã thiết lập kênh ghi nhận phản hồi và lỗi thực tế',
      'Đã cập nhật CHANGELOG.md đầy đủ theo phiên bản',
      'Đã rà soát chi phí vận hành & sao lưu định kỳ',
      'Đã lập danh sách hạng mục cải tiến cho phiên bản kế tiếp',
    ],
  },
];

export const DEFAULT_SECURITY_CHECKS: Omit<SecurityCheckItem, 'checked' | 'evidence'>[] = [
  { id: 'SEC-01', category: 'security', label: 'Không có secrets, token hoặc mật khẩu trong mã nguồn, log, prompt hoặc repo' },
  { id: 'SEC-02', category: 'security', label: 'Xác thực và phân quyền (Authentication/Authorization) được kiểm tra đúng vai trò' },
  { id: 'SEC-03', category: 'security', label: 'Kiểm tra hợp lệ dữ liệu đầu vào (Input validation) và tệp tải lên' },
  { id: 'SEC-04', category: 'security', label: 'Xử lý lỗi an toàn, không lộ secrets, dữ liệu nhạy cảm hay stack trace' },
  { id: 'SEC-05', category: 'security', label: 'Đã rà soát thư viện phụ thuộc (dependency), phiên bản và giấy phép đáng tin cậy' },
  { id: 'SEC-06', category: 'security', label: 'API được bảo vệ; có kiểm soát giới hạn tần suất (rate limit) khi cần' },
  { id: 'SEC-07', category: 'security', label: 'Dữ liệu được bảo vệ khi truyền tải (HTTPS) và lưu trữ theo mức rủi ro' },
  { id: 'SEC-08', category: 'security', label: 'Áp dụng nguyên tắc thu thập dữ liệu & quyền truy cập tối thiểu (Least Privilege)' },
  { id: 'SEC-09', category: 'security', label: 'Có cơ chế sao lưu (backup) và khôi phục (restore) dữ liệu quan trọng' },
  { id: 'SEC-10', category: 'security', label: 'Đã rà soát mô hình mối đe dọa (threat model) và điểm tấn công chính' },
  { id: 'SEC-11', category: 'security', label: 'Logging/telemetry không thu thập dữ liệu cá nhân quá mức' },
  { id: 'SEC-12', category: 'security', label: 'Kiểm soát rủi ro AI (prompt injection, đầu vào không tin cậy, xác nhận người dùng)' },
  { id: 'QA-01', category: 'quality', label: 'UX nhất quán; các trạng thái loading, empty và error hiển thị rõ ràng' },
  { id: 'QA-02', category: 'quality', label: 'Không có lỗi console nghiêm trọng hoặc ngoại lệ chưa được xử lý' },
  { id: 'QA-03', category: 'quality', label: 'Hiệu năng tải trang và thao tác phản hồi mượt mà trên thiết bị mục tiêu' },
  { id: 'QA-04', category: 'quality', label: 'Hỗ trợ truy cập (Accessibility), độ tương phản và điều hướng bàn phím' },
  { id: 'QA-05', category: 'quality', label: 'Có phương án dự phòng khi mất mạng (Offline fallback) hoặc dịch vụ ngoài lỗi' },
  { id: 'QA-06', category: 'quality', label: 'Code tách module rõ ràng, có tài liệu bàn giao dễ bảo trì' },
  { id: 'QA-07', category: 'quality', label: 'Không có chức năng giả, nút trang trí vô nghĩa hoặc placeholder sót lại' },
];

export function createSampleProject(): SopProject {
  const now = new Date().toISOString();
  const sampleDocs: Record<number, string> = {
    0: `# 01. Idea Brief — Sổ Thu Chi Hộ Kinh Doanh

## Ý tưởng nguyên văn
"Tôi muốn làm một ứng dụng gọn nhẹ cho chủ tiệm tạp hóa / hộ kinh doanh tại Việt Nam ghi nhanh thu chi hằng ngày trên điện thoại (iPhone/Android) kể cả khi mất mạng, tối về mở máy tính xuất file tổng kết tháng."

## Dữ kiện đã biết
- Người dùng mục tiêu: Chủ hộ kinh doanh cá thể, tiệm tạp hóa, quán ăn nhỏ tại Việt Nam.
- Bối cảnh sử dụng: Thao tác nhanh bằng 1 tay trên điện thoại tại quầy hàng, mạng 4G/Wi-Fi đôi khi chập chờn.
- Định dạng chuẩn: Tiền VND (dấu chấm ngăn cách nghìn), ngày DD/MM/YYYY, múi giờ Asia/Ho_Chi_Minh.

## Giả định cần kiểm chứng
1. Chủ tiệm muốn nhập giao dịch dưới 5 giây thay vì phân loại kế toán phức tạp.
2. Nhu cầu lớn nhất là xem lãi/lỗ tạm tính trong ngày và xuất báo cáo CSV/JSON dự phòng.

## Kế hoạch kiểm chứng
- Phỏng vấn 5 chủ tiệm tạp hóa quanh khu vực về thói quen ghi sổ hiện tại.`,
    1: `# 02. Problem Discovery — Sổ Thu Chi Hộ Kinh Doanh

## Quy trình hiện tại (As-Is)
- Ghi tay vào sổ giấy hoặc nhắn tin tự gửi vào Zalo cá nhân, cuối tháng cộng tay lại dễ nhầm lẫn.

## Problem Statement
Chủ hộ kinh doanh nhỏ mất 30–45 phút mỗi cuối ngày để đối chiếu tiền mặt và chuyển khoản vì ghi chép rời rạc, dễ mất dữ liệu khi đổi điện thoại.

## Phương án thay thế đã cân nhắc
- Dùng Excel/Google Sheets trên điện thoại: thao tác nhỏ khó bấm khi đang bán hàng, cần mạng ổn định.
- App kế toán doanh nghiệp: quá phức tạp, tốn phí thuê bao cao.

## Chỉ số thành công (Success Metrics)
- Thời gian ghi 1 giao dịch thu/chi <= 8 giây.
- Hoạt động 100% khi tắt mạng (Offline PWA) và khôi phục dữ liệu từ file JSON trong <= 3 giây.`,
    2: `# 03. PRD — Sổ Thu Chi Hộ Kinh Doanh (MVP v1.0)

## Phạm vi MVP
- Ghi nhanh Thu / Chi (số tiền VND, danh mục, hình thức Tiền mặt / Chuyển khoản, ghi chú).
- Tổng hợp theo ngày / tháng (DD/MM/YYYY).
- Hoạt động ngoại tuyến (Offline-first) trên Web, Local, iPhone và Android.
- Xuất / Nhập sao lưu JSON & CSV chuẩn UTF-8.

## Ngoài phạm vi MVP (Out-of-Scope)
- Kết nối ngân hàng tự động (Open Banking), phát hành hóa đơn điện tử cơ quan thuế.`,
    3: `# 04. System Model — Luồng & Trạng thái

## Luồng chính (Input -> Process -> Output)
1. Nhập số tiền VND + loại (Thu/Chi) -> Validate (> 0, <= 10 tỷ) -> Lưu IndexedDB/LocalStorage -> Cập nhật tổng hợp ngày.

## Failure Modes & Khôi phục
- Trình duyệt xóa cache trên iOS Safari: Cảnh báo sao lưu định kỳ và hỗ trợ xuất file JSON 1 chạm.
- Nhập số âm hoặc ký tự chữ: Chặn tại lớp Validation Engine với thông báo tiếng Việt rõ ràng.`,
    4: `# 05. Architecture & UX Decision (ADR-001)

## Lựa chọn kiến trúc
- **Phương án chọn**: React + TypeScript + Vite PWA (Local-first storage + Express optional API) — chi phí vận hành 0đ cho chế độ Local/PWA, cài trực tiếp lên iPhone (Safari Add to Home Screen) và Android (Chrome Install), đóng gói Capacitor khi cần lên Store.
- **Phương án thay thế**: Backend PostgreSQL + Auth đầy đủ — chi phí server định kỳ cao hơn, không cần thiết cho MVP hộ kinh doanh cá nhân.`,
    5: `# 07. Build Plan — Chia Task theo Module
- TASK-01: Domain types & bộ tính toán VND/lãi lỗ thuần TypeScript + Unit tests.
- TASK-02: Giao diện nhập nhanh Thu/Chi tối ưu vùng ngón tay cái trên Mobile.
- TASK-03: Cấu hình PWA manifest, Service Worker offline và sao lưu JSON/CSV.`,
    6: `# 06. UX Spec & Nhật ký Build
- Font chữ Be Vietnam Pro, line-height 1.6, phím bấm tối thiểu 44x44px trên iPhone/Android.
- Đã hoàn thành unit test logic tính toán tiền VND và lưu trữ bền vững.`,
    7: `# 08. Integration Report
- Đã kiểm thử đồng bộ giữa giao diện Mobile Bottom Nav, bảng tổng kết Desktop và cơ chế lưu LocalStorage.`,
    8: `# 09. Test Plan & Kết quả kiểm định
- Bao phủ 100% yêu cầu Must (FR-01 đến FR-04) với Unit Test tự động và kiểm thử trình duyệt.`,
    9: `# 10. Security & Quality Review
- Không lưu mật khẩu/API key ở frontend.
- Dữ liệu nằm trên thiết bị người dùng, có tính năng xuất sao lưu JSON trước khi xóa dữ liệu.`,
    10: `# 11. Release Notes v1.0.0
- Hỗ trợ chạy trên Web, Local, cài đặt màn hình chính iPhone (iOS) và Android.
- Kèm kịch bản đóng gói Capacitor & Docker/Local.`,
    11: `# 12. Feedback Backlog & Bảo trì
- Đề xuất v1.1: Quét mã VietQR thu tiền nhanh và nhắc sao lưu cuối tuần.`,
  };

  return {
    id: 'proj-so-thu-chi-mvp',
    name: 'Sổ Thu Chi Hộ Kinh Doanh',
    summary: 'Ứng dụng ghi chép thu chi offline-first cho hộ kinh doanh Việt Nam, chạy đa nền tảng Web, Local, iPhone và Android.',
    owner: 'Minh Anh (Product Owner)',
    createdAt: now,
    updatedAt: now,
    readmeContent: `# Sổ Thu Chi Hộ Kinh Doanh

Ứng dụng quản lý thu chi thực chiến xây dựng theo quy trình **SOP – AI Software Builder v1.0**.

## Mục tiêu
Giúp chủ hộ kinh doanh ghi nhận dòng tiền dưới 8 giây trên iPhone, Android, trình duyệt Web hoặc chạy Local ngoại tuyến hoàn toàn.

## Nền tảng hỗ trợ
- Web (HTTPS + PWA)
- Local (Offline-first / Node server cục bộ)
- iPhone (iOS Safari PWA / Capacitor iOS)
- Android (Chrome PWA / Capacitor APK)`,
    changelogContent: `# CHANGELOG

## [1.0.0] - 2026-11-29
### Đã phát hành
- Hoàn thiện 12 Cổng SOP từ Idea Brief đến Release v1.0.
- Hỗ trợ ghi thu chi VND, báo cáo ngày/tháng, sao lưu JSON/CSV và PWA đa nền tảng.`,
    adrContent: `# ADR-001: Kiến trúc Local-First PWA đa nền tảng

## Bối cảnh
Người dùng là hộ kinh doanh nhỏ cần chạy được ngay khi mất mạng, không tốn chi phí server hằng tháng, dùng được trên cả iPhone và Android.

## Quyết định
Sử dụng Web SPA + Vite PWA (Workbox Offline Cache) + lưu trữ cục bộ an toàn, kết hợp cấu hình Capacitor để đóng gói iOS/Android khi cần phát hành Store.

## Hệ quả
- Chi phí hạ tầng MVP gần như bằng 0.
- Cần nhắc người dùng xuất file sao lưu JSON định kỳ để tránh mất dữ liệu khi đổi máy.`,
    gates: GATE_DEFINITIONS.map((def) => {
      const isDone = def.id <= 8;
      const isReview = def.id === 9;
      return {
        gateId: def.id,
        status: isDone ? 'passed' : isReview ? 'review' : 'in_progress',
        owner: def.ownerRole,
        decisionNote: isDone
          ? 'Đã nghiệm thu đầy đủ tiêu chí cổng và lưu bằng chứng.'
          : 'Đang rà soát hoàn thiện tiêu chí cổng trước khi phát hành.',
        documentContent: sampleDocs[def.id] || `# ${def.title}\n`,
        checklist: def.defaultChecklist.map((label, idx) => ({
          id: `G${def.id}-C${idx + 1}`,
          label,
          checked: isDone ? true : idx < 2,
        })),
        updatedAt: now,
      };
    }),
    requirements: [
      {
        id: 'FR-01',
        type: 'FR',
        title: 'Ghi nhận giao dịch Thu / Chi theo VND',
        moscow: 'must',
        acceptanceCriteria: 'Nhập số tiền > 0 VND, chọn Thu hoặc Chi, lưu thành công và giữ nguyên sau khi tải lại trang.',
        clarified: true,
      },
      {
        id: 'FR-02',
        type: 'FR',
        title: 'Thống kê tổng thu, tổng chi và số dư theo ngày DD/MM/YYYY',
        moscow: 'must',
        acceptanceCriteria: 'Tính toán chính xác bằng số nguyên VND, không sai số dấu phẩy động.',
        clarified: true,
      },
      {
        id: 'FR-03',
        type: 'FR',
        title: 'Xuất và khôi phục dữ liệu sao lưu JSON / CSV UTF-8',
        moscow: 'must',
        acceptanceCriteria: 'File CSV mở được trên Excel không lỗi dấu tiếng Việt; khôi phục JSON phát hiện bản ghi trùng.',
        clarified: true,
      },
      {
        id: 'NFR-01',
        type: 'NFR',
        title: 'Hoạt động ngoại tuyến (Offline PWA) trên iPhone & Android',
        moscow: 'must',
        acceptanceCriteria: 'Khi ngắt kết nối mạng, ứng dụng vẫn mở được màn hình chính và ghi được dữ liệu cục bộ.',
        clarified: true,
      },
      {
        id: 'FR-04',
        type: 'FR',
        title: 'Tìm kiếm và lọc giao dịch theo danh mục',
        moscow: 'should',
        acceptanceCriteria: 'Lọc tức thì theo từ khóa ghi chú hoặc hình thức thanh toán.',
        clarified: true,
      },
    ],
    tasks: [
      {
        id: 'TASK-01',
        title: 'Xây dựng bộ máy tính toán dòng tiền VND & kiểm tra biên',
        moduleName: 'src/domain/ledgerEngine.ts',
        goal: 'Tách biệt logic cộng trừ VND và định dạng ngày Asia/Ho_Chi_Minh khỏi UI.',
        targetFiles: 'src/domain/ledgerEngine.ts, src/domain/ledgerEngine.test.ts',
        doNotTouch: 'src/components/*',
        acceptanceCriteria: 'Unit test chạy bằng node:test đạt 100%, xử lý số tiền âm/rỗng/cực đại.',
        testCommand: 'npx tsx --test src/domain/ledgerEngine.test.ts',
        checkpointTag: 'v0.1.0-domain',
        status: 'done',
      },
      {
        id: 'TASK-02',
        title: 'Giao diện ghi nhanh Thu/Chi chuẩn Mobile-first (>= 44px touch)',
        moduleName: 'src/components/QuickEntryForm.tsx',
        goal: 'Hoàn thành nhập giao dịch <= 3 chạm trên iPhone/Android.',
        targetFiles: 'src/components/QuickEntryForm.tsx',
        doNotTouch: 'src/domain/ledgerEngine.ts',
        acceptanceCriteria: 'Nút bấm >= 44px, có thông báo lỗi tiếng Việt rõ ràng khi để trống số tiền.',
        testCommand: 'npm run lint && npm run build',
        checkpointTag: 'v0.2.0-ui',
        status: 'done',
      },
      {
        id: 'TASK-03',
        title: 'Tích hợp PWA Manifest, Service Worker & Hướng dẫn cài đặt iOS/Android',
        moduleName: 'vite.config.ts, src/components/PWAInstallBanner.tsx',
        goal: 'Chạy mượt ngoại tuyến trên Web, Local, iPhone Safari và Android Chrome.',
        targetFiles: 'vite.config.ts, index.html, src/components/PWAInstallBanner.tsx',
        doNotTouch: 'src/domain/*',
        acceptanceCriteria: 'Có manifest hợp lệ, icon 192/512/apple-touch-icon và nút cài đặt hoạt động.',
        testCommand: 'npm run build',
        checkpointTag: 'v0.3.0-pwa',
        status: 'doing',
      },
    ],
    testCases: [
      {
        id: 'TC-01',
        requirementId: 'FR-01',
        layer: 'unit',
        title: 'Kiểm tra lưu giao dịch Thu/Chi hợp lệ và chặn số tiền <= 0',
        steps: '1. Nhập 150000 VND.\n2. Chọn loại Thu.\n3. Thử nhập -5000 để kiểm tra chặn lỗi.',
        expected: 'Chấp nhận 150.000 đ; từ chối -5.000 đ kèm thông báo lỗi.',
        actual: 'Đạt theo kết quả unit test và kiểm tra thực tế trên trình duyệt.',
        status: 'passed',
      },
      {
        id: 'TC-02',
        requirementId: 'FR-02',
        layer: 'unit',
        title: 'Kiểm tra tổng thu - chi không sai số và định dạng DD/MM/YYYY',
        steps: '1. Thêm 3 giao dịch trong ngày.\n2. Kiểm tra số dư ròng và múi giờ VN.',
        expected: 'Số dư khớp chính xác tuyệt đối.',
        actual: 'Đạt 100% assertion.',
        status: 'passed',
      },
      {
        id: 'TC-03',
        requirementId: 'FR-03',
        layer: 'e2e',
        title: 'Xuất file sao lưu JSON và khôi phục khi dữ liệu rỗng',
        steps: '1. Xuất file JSON.\n2. Xóa bộ nhớ.\n3. Nhập lại file JSON.',
        expected: 'Khôi phục nguyên vẹn toàn bộ bản ghi không trùng lặp.',
        actual: 'Đã kiểm thử thành công trên Chrome Desktop.',
        status: 'passed',
      },
      {
        id: 'TC-04',
        requirementId: 'NFR-01',
        layer: 'integration',
        title: 'Chạy ứng dụng ở chế độ Offline trên iOS Safari & Android Chrome',
        steps: '1. Cài đặt PWA ra màn hình chính.\n2. Bật chế độ máy bay.\n3. Mở lại app.',
        expected: 'App mở được bình thường và thông báo trạng thái ngoại tuyến.',
        actual: 'Chưa chạy bước nghiệm thu cuối trên thiết bị iPhone thật.',
        status: 'not_run',
      },
    ],
    defects: [
      {
        id: 'BUG-01',
        title: 'Cảnh báo bộ nhớ iOS Safari có thể bị thu hồi nếu không dùng sau 7 ngày',
        severity: 'medium',
        requirementId: 'FR-03',
        stepsToReproduce: '1. Lưu dữ liệu chỉ trong LocalStorage trên iOS Safari.\n2. Không mở web quá 7 ngày (ITP policy).',
        rootCause: 'Chính sách WebKit trên iOS nếu chưa thêm PWA ra Màn hình chính.',
        fixPlan: 'Bổ sung hướng dẫn Thêm vào Màn hình chính iPhone và nhắc xuất file JSON sao lưu.',
        status: 'resolved',
      },
    ],
    securityChecks: DEFAULT_SECURITY_CHECKS.map((item, idx) => ({
      ...item,
      checked: idx < 15,
      evidence: idx < 15 ? 'Đã rà soát trên mã nguồn hiện tại.' : '',
    })),
    packaging: {
      appId: 'vn.sopbuilder.sothuchi',
      appName: 'Sổ Thu Chi Hộ Kinh Doanh',
      shortName: 'Sổ Thu Chi',
      version: '1.0.0',
      targetPlatforms: ['web', 'local', 'ios', 'android'],
      localPort: 3000,
      offlineEnabled: true,
      iosBundleVerified: true,
      androidApkVerified: true,
      rollbackVersion: '0.9.0-beta',
    },
    business: {
      targetSegment: 'Chủ tiệm tạp hóa, quán ăn nhỏ và hộ kinh doanh cá thể tại Việt Nam (1–5 nhân sự)',
      customerPain: 'Ghi tay sổ giấy hoặc nhắn Zalo dễ thất thoát, mất 30–45 phút cuối ngày đối chiếu tiền mặt & chuyển khoản.',
      marketSizeNote: 'Hơn 5 triệu hộ kinh doanh cá thể tại Việt Nam; mục tiêu giai đoạn đầu 2.000 hộ trả phí.',
      uniqueValueProp: 'Ghi 1 giao dịch dưới 8 giây bằng 1 tay trên iPhone/Android, chạy 100% khi mất mạng và sao lưu CSV/JSON miễn phí.',
      revenueModel: 'freemium',
      pricePerCustomerVnd: 79000,
      variableCostPerCustomerVnd: 7000,
      fixedCostMonthlyVnd: 7200000,
      cacVnd: 140000,
      targetCustomers: 180,
      competitors: [
        {
          id: 'CMP-01',
          name: 'Sổ giấy & Excel thủ công',
          priceVnd: 0,
          strength: 'Quen thuộc, không cần cài app mới',
          weaknessGap: 'Dễ cộng nhầm, không tổng hợp tức thì theo ngày/tháng trên điện thoại',
        },
        {
          id: 'CMP-02',
          name: 'Phần mềm kế toán doanh nghiệp',
          priceVnd: 250000,
          strength: 'Đầy đủ nghiệp vụ thuế và hóa đơn',
          weaknessGap: 'Quá phức tạp, giá cao và phụ thuộc mạng Internet liên tục',
        },
      ],
    },
    operations: {
      tickets: [
        {
          id: 'SUP-01',
          customerName: 'Tiệm Tạp Hóa Cô Ba',
          channel: 'Zalo',
          topic: 'Hướng dẫn thêm biểu tượng ra Màn hình chính iPhone Safari',
          status: 'resolved',
          satisfaction: 5,
          createdAt: now,
        },
        {
          id: 'SUP-02',
          customerName: 'Quán Cà Phê Sáng Q.3',
          channel: 'In-App',
          topic: 'Đề xuất xuất thêm mẫu tổng hợp chi theo tuần',
          status: 'supporting',
          satisfaction: 4,
          createdAt: now,
        },
      ],
      ledger: [
        {
          id: 'LED-01',
          kind: 'revenue',
          category: 'Thuê bao gói Pro (180 hộ)',
          amountVnd: 14220000,
          note: 'Doanh thu tháng hiện tại',
          dateIso: '2026-11-29',
        },
        {
          id: 'LED-02',
          kind: 'cost',
          category: 'Hạ tầng Cloud & Domain',
          amountVnd: 1200000,
          note: 'Server + SSL hàng tháng',
          dateIso: '2026-11-29',
        },
        {
          id: 'LED-03',
          kind: 'cost',
          category: 'Chăm sóc khách hàng & Marketing',
          amountVnd: 3500000,
          note: 'Hỗ trợ Zalo OA & hướng dẫn sử dụng',
          dateIso: '2026-11-29',
        },
      ],
      improvements: [
        {
          id: 'IMP-01',
          title: 'Bổ sung mẫu báo cáo chi phí theo tuần (từ phản hồi SUP-02)',
          source: 'SUP-02 · Quán Cà Phê Sáng Q.3',
          impact: 'high',
          status: 'in_progress',
        },
        {
          id: 'IMP-02',
          title: 'Nhắc sao lưu dữ liệu JSON định kỳ vào Chủ nhật',
          source: 'Gate 9 Security Review',
          impact: 'medium',
          status: 'backlog',
        },
      ],
    },
    companySop: createSampleCompanySopState(),
  };
}

export function createBlankProject(params: {
  name: string;
  summary: string;
  owner: string;
  targetPlatforms: TargetPlatform[];
}): SopProject {
  const now = new Date().toISOString();
  const slug = params.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 18) || 'ungdung';

  return {
    id: `proj-${Date.now()}`,
    name: params.name.trim(),
    summary: params.summary.trim(),
    owner: params.owner.trim() || 'Product Owner',
    createdAt: now,
    updatedAt: now,
    readmeContent: `# ${params.name.trim()}\n\n${params.summary.trim()}\n\n## Quy trình phát triển\nDự án được quản lý theo SOP – AI Software Builder v1.0 (12 Cổng).`,
    changelogContent: `# CHANGELOG\n\n## [0.1.0] - Khởi tạo dự án\n- Khởi tạo hồ sơ SOP 12 Cổng.`,
    adrContent: `# ADR-001: Định hướng kiến trúc ban đầu\n\n- Đang chờ hoàn thành Gate 4 để chốt kiến trúc chính thức.`,
    gates: GATE_DEFINITIONS.map((def) => ({
      gateId: def.id,
      status: def.id === 0 ? 'in_progress' : 'not_started',
      owner: params.owner.trim() || def.ownerRole,
      decisionNote: '',
      documentContent: `# ${def.title}\n\n## Mục tiêu\n${def.goal}\n\n## Nội dung thực hiện\n- Điền dữ kiện và bằng chứng tại đây.\n`,
      checklist: def.defaultChecklist.map((label, idx) => ({
        id: `G${def.id}-C${idx + 1}`,
        label,
        checked: false,
      })),
      updatedAt: now,
    })),
    requirements: [],
    tasks: [],
    testCases: [],
    defects: [],
    securityChecks: DEFAULT_SECURITY_CHECKS.map((item) => ({
      ...item,
      checked: false,
      evidence: '',
    })),
    packaging: {
      appId: `vn.sop.${slug}`,
      appName: params.name.trim(),
      shortName: params.name.trim().slice(0, 12),
      version: '0.1.0',
      targetPlatforms: params.targetPlatforms.length > 0 ? params.targetPlatforms : ['web', 'local'],
      localPort: 3000,
      offlineEnabled: true,
      iosBundleVerified: false,
      androidApkVerified: false,
      rollbackVersion: '0.0.0-init',
    },
    business: createEmptyBusinessState(),
    operations: createEmptyOperationState(),
    companySop: createEmptyCompanySopState(),
  };
}
