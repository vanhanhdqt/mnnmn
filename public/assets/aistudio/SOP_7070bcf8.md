# SOP – ONE-PERSON AI SOFTWARE COMPANY

**Phiên bản:** 1.0  
**Mục tiêu:** Thiết kế và vận hành một doanh nghiệp phần mềm do một người điều hành, trong đó AI đảm nhiệm phần lớn công việc có thể chuẩn hóa, tự động hóa và kiểm tra được; hướng tới phục vụ 1.000–10.000 khách hàng mà không cần xây dựng bộ máy nhân sự truyền thống.  
**Đối tượng sử dụng:** Founder/solo operator, AI Software Builder, nhóm khởi nghiệp tinh gọn.  
**Nguyên tắc:** AI thực thi trong phạm vi được cấp quyền; con người chịu trách nhiệm cuối cùng về sản phẩm, khách hàng, tiền, dữ liệu, pháp lý và rủi ro.

---

## 0. Tóm tắt điều hành

### 0.1. Có thể hay không?

**Có thể trong một số mô hình kinh doanh; không phải với mọi loại phần mềm.** Một người cùng hệ thống AI có cơ hội phục vụ 1.000–10.000 khách hàng khi sản phẩm có các đặc điểm:

- Giải quyết một nhóm nhu cầu hẹp, lặp lại và có thể chuẩn hóa.
- Khách hàng tự đăng ký, tự thiết lập, tự sử dụng và tự thanh toán.
- Sản phẩm có ít ngoại lệ nghiệp vụ, ít tùy biến riêng cho từng khách hàng.
- Hỗ trợ phần lớn qua tài liệu, hướng dẫn trong sản phẩm và AI support có kiểm soát.
- Hạ tầng có khả năng mở rộng, đo lường, tự phục hồi ở các lỗi thông thường.
- Chi phí biến đổi trên mỗi khách hàng thấp và có giới hạn sử dụng rõ ràng.
- Rủi ro pháp lý, an toàn và trách nhiệm ở mức có thể quản trị bằng quy trình phù hợp.

Mô hình này khó phù hợp nếu sản phẩm cần tư vấn chuyên sâu cho từng khách hàng, xử lý dữ liệu đặc biệt nhạy cảm, đưa ra quyết định có hậu quả lớn, tích hợp tùy biến liên tục hoặc cam kết SLA nghiêm ngặt nhưng không có người trực vận hành.

### 0.2. “Một người” không có nghĩa là “không có con người nào khác”

Mô hình thực tế nên được hiểu là **một người điều hành cốt lõi + AI + dịch vụ chuyên môn thuê ngoài khi cần**. Có thể không có đội ngũ nhân viên toàn thời gian, nhưng vẫn cần luật sư, kế toán, kiểm thử bảo mật độc lập, nhà cung cấp cloud, đơn vị thanh toán hoặc chuyên gia theo hợp đồng ở những thời điểm phù hợp.

### 0.3. Mục tiêu vận hành

Không đặt mục tiêu “AI tự làm mọi thứ”. Đặt mục tiêu:

1. Tự động hóa công việc lặp lại, có quy tắc và có thể kiểm chứng.
2. Chuyển ngoại lệ và quyết định rủi ro cao cho con người.
3. Giữ mọi hành động quan trọng có log, quyền hạn và khả năng hoàn tác.
4. Thiết kế sản phẩm để khách hàng ít cần hỗ trợ.
5. Tăng số khách hàng nhanh hơn mức tăng của khối lượng công việc thủ công.

---

## 1. Nguyên lý thiết kế doanh nghiệp AI-native

### 1.1. Sáu nguyên lý bắt buộc

| Nguyên lý | Quy tắc vận hành |
|---|---|
| Productized, not bespoke | Bán một sản phẩm chuẩn hóa; không biến mỗi khách hàng thành một dự án riêng. |
| Self-service first | Khách hàng có thể đăng ký, thanh toán, onboarding, sử dụng và hủy dịch vụ mà không cần gặp founder. |
| AI with bounded authority | Mỗi AI agent chỉ được dùng đúng dữ liệu, công cụ và quyền hạn cần thiết. |
| Human approval for high impact | Con người duyệt các hành động liên quan tiền, dữ liệu nhạy cảm, pháp lý, bảo mật, thay đổi production lớn và cam kết với khách hàng. |
| Observable by default | Mọi luồng quan trọng đều có log, metric, alert, trace và chủ sở hữu. |
| Reversible operations | Có backup, rollback, feature flag, giới hạn thiệt hại và quy trình khôi phục. |

### 1.2. Công thức năng lực

> **Năng lực phục vụ quy mô = Sản phẩm chuẩn hóa × Tự phục vụ × Tự động hóa đáng tin cậy × Hạ tầng quan sát được × Kiểm soát rủi ro**

Nếu một yếu tố gần bằng 0, toàn hệ thống sẽ bị nghẽn ở yếu tố đó. Ví dụ: marketing có thể đưa về 10.000 khách hàng, nhưng onboarding khó hiểu hoặc chi phí xử lý AI quá cao sẽ khiến mô hình không bền vững.

### 1.3. Phân biệt ba loại công việc

- **Công việc có thể tự động hoàn toàn:** gửi hóa đơn, hướng dẫn thao tác, phân loại ticket, chạy test định kỳ, tạo báo cáo.
- **Công việc AI đề xuất – người duyệt:** hoàn tiền lớn, thay đổi gói, phản hồi khiếu nại phức tạp, deploy thay đổi rủi ro cao, thay đổi chính sách dữ liệu.
- **Công việc phải có người chịu trách nhiệm:** chiến lược, định giá, chấp nhận rủi ro, xử lý sự cố nghiêm trọng, nghĩa vụ pháp lý, quyết định liên quan quyền lợi khách hàng.

---

## 2. Chọn mô hình kinh doanh có thể vận hành tinh gọn

### 2.1. Bộ lọc chọn thị trường

Chấm từng ý tưởng từ 1 đến 5 điểm. Đây là công cụ ra quyết định nội bộ, không phải chuẩn ngành.

| Tiêu chí | Câu hỏi |
|---|---|
| Mức độ đau | Vấn đề có thường xuyên, tốn thời gian hoặc gây tổn thất không? |
| Mức sẵn sàng trả tiền | Khách hàng đang trả tiền hoặc dùng nguồn lực để giải quyết vấn đề này chưa? |
| Tần suất sử dụng | Nhu cầu lặp lại hằng ngày, tuần hay tháng? |
| Khả năng chuẩn hóa | 80–90% trường hợp có cùng một quy trình không? |
| Tự phục vụ | Khách hàng có thể tự hiểu và tự dùng không? |
| Chi phí biến đổi | Chi phí cloud, API, AI, lưu trữ trên mỗi khách hàng có dự đoán được không? |
| Khả năng tiếp cận | Có kênh tiếp cận khách hàng cụ thể, đo được không? |
| Rủi ro | Có thể giới hạn tác hại khi hệ thống sai hoặc ngừng hoạt động không? |

**Quy tắc:** Không xây sản phẩm chỉ vì AI có thể tạo ra nó. Phải xác minh vấn đề, người mua, ngân sách, tần suất và cách tiếp cận khách hàng trước.

### 2.2. Ưu tiên thị trường ngách

Ưu tiên một nhóm khách hàng có công việc cụ thể, ví dụ: cửa hàng dịch vụ ảnh, đơn vị xử lý hồ sơ, nhà cung cấp dịch vụ kế toán, doanh nghiệp phân phối hoặc một nhóm nghề có quy trình lặp lại.

Tránh bắt đầu bằng lời hứa quá rộng như “AI làm mọi thứ cho mọi doanh nghiệp”. Sản phẩm càng rộng thì càng nhiều ngoại lệ, yêu cầu hỗ trợ và trách nhiệm.

### 2.3. Kiểm chứng trước khi xây

Tối thiểu phải có:

- 10–20 cuộc trao đổi với người dùng tiềm năng thuộc cùng phân khúc (mốc tham khảo nội bộ).
- 3–5 người đồng ý thử nghiệm hoặc cung cấp quy trình/dữ liệu mẫu đã được phép sử dụng.
- Một mô tả rõ về quy trình hiện tại, chi phí, lỗi, thời gian và người ra quyết định mua.
- Một cách đo giá trị: số giờ tiết kiệm, tỷ lệ lỗi giảm, thời gian xử lý giảm hoặc doanh thu tăng.
- Một tín hiệu cam kết thật: dùng thử có lịch, thư bày tỏ quan tâm, đặt cọc hoặc trả tiền pilot. Lời khen không được xem là xác nhận thị trường.

---

## 3. Mô hình tổ chức: một người điều hành, nhiều vai trò AI

AI không nên được tổ chức thành một “siêu agent” có toàn quyền. Hãy thiết kế các vai trò chuyên biệt, quyền hạn riêng, hợp đồng đầu vào/đầu ra và điểm bàn giao rõ ràng.

### 3.1. Sơ đồ tổ chức ảo

```text
                         FOUNDER / HUMAN OWNER
                    (Mục tiêu, ngân sách, quyết định cuối)
                                  |
                           AI ORCHESTRATOR
                     (Điều phối, lập kế hoạch, giao việc)
                                  |
       +--------------------------+--------------------------+
       |            |             |            |              |
   Market AI    Product AI    Engineering AI  QA/Security AI  Business Ops AI
       |            |             |            |              |
   Research     PRD/UX/Flow   Code/Infra/API   Tests/Review   Billing/CRM/Reports
       |            |             |            |              |
       +------------+-------------+------------+--------------+
                                  |
                         HUMAN APPROVAL GATES
                                  |
                 Khách hàng / Sản phẩm / Tài chính / Production
```

### 3.2. Vai trò và đầu ra bắt buộc

| Vai trò AI | Nhiệm vụ | Đầu ra phải lưu |
|---|---|---|
| Market Research Agent | Phân tích phân khúc, đối thủ, nhu cầu, từ khóa, phản hồi | Market brief, nguồn tham khảo, giả thuyết chưa xác minh |
| Product Manager Agent | Chuyển vấn đề thành yêu cầu, use case, acceptance criteria | PRD, backlog, quyết định sản phẩm |
| UX Agent | Luồng người dùng, wireframe, nội dung giao diện, khả năng tiếp cận | User flow, UI spec, nội dung lỗi/hướng dẫn |
| Architect Agent | Chọn kiến trúc, mô hình dữ liệu, API, tích hợp, phương án dự phòng | Architecture Decision Records (ADR), sơ đồ, threat model |
| Coding Agent | Viết code theo task nhỏ, tạo test, cập nhật tài liệu | Pull request/commit, thay đổi code, test liên quan |
| QA Agent | Kiểm thử chức năng, hồi quy, biên, hiệu năng | Test plan, test report, defect log |
| Security Agent | Rà soát quyền truy cập, dependency, secret, dữ liệu, cấu hình | Threat checklist, findings, mức độ rủi ro |
| Support Agent | Trả lời câu hỏi theo tài liệu, phân loại và tạo ticket | Hội thoại, nguồn tài liệu, mức tự tin, trạng thái xử lý |
| Customer Success Agent | Onboarding, hướng dẫn kích hoạt, nhắc người dùng bỏ dở | Activation report, health score, cảnh báo churn |
| Finance Ops Agent | Đối soát thanh toán, hóa đơn, chi phí API/cloud | Báo cáo thu chi, sai lệch, cảnh báo ngân sách |
| Growth Agent | Nội dung, SEO, email có sự đồng ý, thử nghiệm chuyển đổi | Campaign brief, số liệu, chi phí, kết quả thử nghiệm |
| Orchestrator | Phân công, theo dõi trạng thái, nhắc Gate, tổng hợp rủi ro | Task graph, run log, approval queue, daily brief |

### 3.3. Founder vẫn giữ những quyền nào?

Founder giữ quyền quyết định đối với:

- Chiến lược, phân khúc và định vị.
- Giá bán, chính sách hoàn tiền và cam kết hợp đồng.
- Quyền truy cập production, dữ liệu khách hàng và khóa bí mật.
- Phát hành thay đổi có rủi ro cao.
- Phản hồi pháp lý, khiếu nại nghiêm trọng và sự cố bảo mật.
- Chi tiêu vượt ngưỡng ngân sách.
- Chấp nhận ngoại lệ về bảo mật, quyền riêng tư hoặc chất lượng.

**Không cấp cho agent quyền tự nâng quyền, tự thay đổi chính sách, tự xóa log, tự xuất dữ liệu khách hàng hoặc tự phê duyệt chính hành động nhạy cảm của nó.**

---

## 4. Kiến trúc hệ thống AI vận hành công ty

### 4.1. Các lớp kiến trúc

```text
CUSTOMER CHANNELS
Web app | Mobile web | Email | Help Center | In-app chat
                         |
IDENTITY & ACCESS
Login | MFA | Tenant isolation | RBAC | Consent | Session control
                         |
PRODUCT PLATFORM
Frontend | API Gateway | Backend services | Database | File storage
                         |
WORKFLOW & AUTOMATION
Queue | Scheduler | Webhooks | Billing events | Notification service
                         |
AI CONTROL PLANE
Orchestrator | Specialized agents | Retrieval | Tool registry | Evaluations
                         |
TRUST & OPERATIONS
Audit logs | Monitoring | Alerts | Backups | Secrets | Security scanning
                         |
HUMAN CONTROL
Approval inbox | Incident commander | Finance/legal review | Release approval
```

### 4.2. Quy tắc kiến trúc

1. **Tách ứng dụng khách hàng khỏi hệ thống điều phối AI nội bộ.** Lỗi của agent không được làm sập sản phẩm cốt lõi.
2. **Tách dữ liệu theo tenant.** Mỗi khách hàng chỉ truy cập đúng dữ liệu được cấp quyền; kiểm tra cả ở tầng ứng dụng lẫn tầng dữ liệu khi phù hợp.
3. **API có xác thực và giới hạn tốc độ.** Không để endpoint nhạy cảm công khai không kiểm soát.
4. **Tác vụ dài chạy qua hàng đợi.** Có retry, timeout, idempotency key, dead-letter queue và trạng thái tiến trình.
5. **Không để trình duyệt chứa secret.** API key, khóa thanh toán, khóa database phải nằm ở server hoặc secret manager.
6. **Có audit log.** Ghi ai/agent nào làm gì, với đối tượng nào, lúc nào, kết quả gì; hạn chế ghi nội dung nhạy cảm không cần thiết.
7. **Có khả năng rollback.** Version hóa schema và ứng dụng; backup; feature flag; quy trình khôi phục đã thử.
8. **AI là thành phần có thể thay thế.** Nếu model hoặc nhà cung cấp AI ngừng hoạt động, các chức năng không phụ thuộc AI vẫn phải hoạt động hoặc chuyển sang chế độ suy giảm có thông báo.
9. **Định mức sử dụng.** Hạn mức theo gói, theo tenant và theo người dùng; chống lạm dụng và hóa đơn bất ngờ.
10. **Thiết kế cho quan sát.** Có dashboard về lỗi, latency, queue, token/API cost, thanh toán, activation và churn.

### 4.3. AI Control Plane

AI Control Plane là bộ phận quản lý các agent. Nó nên có:

- **Orchestrator:** nhận mục tiêu, chia thành task, phân công agent và theo dõi phụ thuộc.
- **Agent registry:** danh sách agent, phiên bản, vai trò, giới hạn, chủ sở hữu.
- **Tool registry:** công cụ nào được gọi, schema đầu vào/đầu ra và quyền cần thiết.
- **Context/RAG:** chỉ truy xuất tài liệu có quyền; lưu nguồn và phiên bản tài liệu.
- **Policy engine:** chặn thao tác trái quyền hoặc vượt ngân sách.
- **Approval queue:** gom hành động cần con người phê duyệt.
- **Evaluation harness:** bộ kiểm tra chất lượng, độ chính xác, an toàn và chi phí.
- **Run log:** lịch sử thực thi, lỗi, công cụ đã gọi và trạng thái cuối.

### 4.4. Không tin đầu ra AI theo mặc định

Mọi kết quả AI quan trọng cần được xác minh bằng một trong các cách:

- Test tự động hoặc phép kiểm tra xác định.
- Đối chiếu với dữ liệu nguồn có quyền sử dụng.
- Ràng buộc schema và validation.
- Một agent khác kiểm tra độc lập nhưng không dùng chung giả định mù quáng.
- Con người duyệt khi hậu quả sai lớn.

Không dùng “AI tự đánh giá rằng mình làm đúng” làm bằng chứng duy nhất.

---

## 5. SOP từ ý tưởng đến sản phẩm có khách hàng

Mỗi Gate phải có **đầu vào, hoạt động, đầu ra, tiêu chí qua Gate và người phê duyệt**. Không nhảy Gate chỉ vì AI đã tạo xong tài liệu.

### G0 – Nhận ý tưởng và phân loại

**Đầu vào:** ý tưởng, mô tả vấn đề hoặc yêu cầu khách hàng.  
**AI thực hiện:** hỏi làm rõ, tóm tắt, nhận diện nhóm người dùng, rủi ro và giả định.  
**Đầu ra:** Idea Brief gồm vấn đề, người gặp vấn đề, bối cảnh, tác động, giả định, câu hỏi còn thiếu.  
**Qua Gate khi:** vấn đề được mô tả rõ, không chỉ là danh sách tính năng.  
**Người duyệt:** Founder.

### G1 – Kiểm chứng nhu cầu và thị trường

**AI thực hiện:** phân nhóm khách hàng, tổng hợp nghiên cứu, lập danh sách đối thủ/giải pháp thay thế, thiết kế kịch bản phỏng vấn, phân tích phản hồi.  
**Đầu ra:** Market Validation Pack, danh sách nguồn, bằng chứng và giả thuyết.  
**Qua Gate khi:** có nhóm khách hàng xác định, vấn đề đủ thường xuyên/đắt đỏ, có tín hiệu sẵn sàng trả tiền và có kênh tiếp cận.  
**Người duyệt:** Founder; không để AI tự kết luận thị trường có nhu cầu chỉ từ dữ liệu thứ cấp.

### G2 – Mô hình kinh doanh và kinh tế đơn vị

**AI thực hiện:** đề xuất gói giá, giới hạn sử dụng, dự toán chi phí và kịch bản.  
**Đầu ra:** Business Model Canvas rút gọn, pricing sheet, unit economics.  
**Qua Gate khi:** dự báo có lãi gộp khả thi trong kịch bản thận trọng; có cách đo CAC, conversion, churn và chi phí phục vụ.  
**Người duyệt:** Founder; kế toán/chuyên gia tài chính khi cần.

### G3 – PRD và tiêu chí nghiệm thu

**AI thực hiện:** tạo persona, job-to-be-done, user stories, use cases, luồng chính, luồng lỗi, tiêu chí chấp nhận.  
**Đầu ra:** PRD, backlog, glossary và out-of-scope.  
**Qua Gate khi:** mỗi tính năng quan trọng có cách kiểm tra đúng/sai; xác định rõ điều chưa làm.  
**Người duyệt:** Founder/Product Owner.

### G4 – Kiến trúc, dữ liệu và threat model

**AI thực hiện:** đề xuất kiến trúc, mô hình tenant, API, data flow, nhà cung cấp, chiến lược backup, threat model và phương án fallback.  
**Đầu ra:** Architecture Decision Records, sơ đồ hệ thống, data inventory, threat model.  
**Qua Gate khi:** xác định dữ liệu nào được thu, nơi lưu, thời hạn lưu, ai truy cập, cách xóa/xuất dữ liệu và giới hạn rủi ro.  
**Người duyệt:** Founder; chuyên gia độc lập với sản phẩm có dữ liệu nhạy cảm hoặc rủi ro cao.

### G5 – Prototype và kiểm chứng trải nghiệm

**AI thực hiện:** tạo wireframe/prototype, nội dung, flow và prototype dùng thử.  
**Đầu ra:** prototype, usability notes và danh sách thay đổi.  
**Qua Gate khi:** người dùng mục tiêu có thể hoàn thành tác vụ cốt lõi mà không cần Founder giải thích liên tục.  
**Người duyệt:** Founder và người dùng thử.

### G6 – Build theo lát cắt nhỏ

**AI thực hiện:** chia task, viết code, unit test, tài liệu và pull request theo từng thay đổi nhỏ.  
**Đầu ra:** source code, commit, test, migration, changelog.  
**Quy tắc:** không giao “xây toàn bộ app” trong một prompt; mỗi task có phạm vi, tiêu chí hoàn thành và file được phép sửa.  
**Qua Gate khi:** CI xanh, code review hoàn thành, không có secret, dependency và migration được rà soát.  
**Người duyệt:** Founder/maintainer.

### G7 – QA, security và kiểm thử tải

**AI thực hiện:** unit, integration, end-to-end, regression, accessibility, dependency scan, static analysis, kiểm tra quyền truy cập và test tải theo kịch bản.  
**Đầu ra:** test report, security findings, defect log, residual risk register.  
**Qua Gate khi:** không còn lỗi Critical/High chưa được xử lý hoặc chấp nhận rủi ro bằng văn bản; luồng quan trọng có test; backup/restore được kiểm chứng.  
**Người duyệt:** Founder; thuê pentest/kiểm toán độc lập tùy mức độ rủi ro.

### G8 – Pilot có kiểm soát

**AI thực hiện:** onboarding, thu thập feedback, phân tích hành vi và báo cáo lỗi.  
**Đầu ra:** pilot report, activation funnel, danh sách vấn đề theo mức độ.  
**Qua Gate khi:** khách hàng mục tiêu hoàn thành tác vụ chính, giá trị được đo, chi phí phục vụ được quan sát và các lỗi nghiêm trọng được xử lý.  
**Người duyệt:** Founder.

### G9 – Release

**AI thực hiện:** tạo release note, checklist, hướng dẫn, smoke test, kế hoạch rollback.  
**Đầu ra:** release package, phiên bản, migration plan, runbook.  
**Qua Gate khi:** có backup, monitoring, rollback, support docs, status page/notification path và người chịu trách nhiệm sự cố.  
**Người duyệt:** Founder; production release rủi ro cao phải có phê duyệt trực tiếp.

### G10 – Vận hành và chăm sóc khách hàng

**AI thực hiện:** support cấp 1, phân loại ticket, onboarding, nhắc thao tác, đối soát sơ bộ, báo cáo chất lượng.  
**Đầu ra:** support log, knowledge base update, customer health report, anomaly alert.  
**Qua Gate liên tục:** ticket được đóng có bằng chứng, khách hàng biết trạng thái, vấn đề vượt quyền được chuyển người thật.

### G11 – Cải tiến và mở rộng

**AI thực hiện:** phân tích usage, churn, lỗi lặp, yêu cầu tính năng và chi phí.  
**Đầu ra:** monthly product review, backlog ưu tiên, cost optimization plan.  
**Qua Gate khi:** thay đổi có giả thuyết, metric thành công, thử nghiệm và phương án rollback.

---

## 6. SOP vận hành khách hàng ở quy mô 1.000–10.000

### 6.1. Vòng đời khách hàng tự phục vụ

```text
Awareness
   -> Website / Landing page
   -> Trial or Signup
   -> Email verification / MFA as appropriate
   -> Guided onboarding
   -> First value moment (activation)
   -> Paid conversion
   -> In-product education + AI support
   -> Renewal / Expansion
   -> Cancellation / Data export / Deletion flow
```

Mỗi bước phải đo được. Không dùng email tự động để che giấu một onboarding khó hiểu.

### 6.2. Onboarding không cần gặp Founder

Bắt buộc có:

- Trang giới thiệu rõ sản phẩm dành cho ai và không dành cho ai.
- Demo hoặc dữ liệu mẫu.
- Wizard thiết lập theo từng bước.
- Kiểm tra cấu hình và thông báo lỗi có cách khắc phục.
- Checklist “hoàn thành tác vụ đầu tiên”.
- Video/hướng dẫn ngắn và bài viết tra cứu.
- Kênh yêu cầu hỗ trợ, hiển thị thời gian phản hồi dự kiến.
- Cách hủy, xuất dữ liệu và xóa tài khoản rõ ràng.

### 6.3. Phân tầng hỗ trợ

| Cấp | Loại vấn đề | AI được làm gì? | Khi nào chuyển người? |
|---|---|---|---|
| L0 – Self-service | Hướng dẫn, FAQ, cách dùng | Tìm và trích dẫn bài hướng dẫn | Không tìm thấy câu trả lời hoặc người dùng yêu cầu người thật |
| L1 – AI support | Lỗi phổ biến, trạng thái đơn, cấu hình thường gặp | Chẩn đoán bằng dữ liệu được phép, đề xuất bước sửa an toàn | Độ tin cậy thấp, lặp lỗi, ảnh hưởng nhiều khách hàng |
| L2 – Founder review | Thanh toán, dữ liệu, khiếu nại, tích hợp | Thu thập thông tin, tóm tắt, đề xuất phương án | Luôn cần người duyệt trước quyết định tác động quyền lợi/tiền/dữ liệu |
| L3 – Specialist | Bảo mật nghiêm trọng, pháp lý, hạ tầng phức tạp | Thu thập log đã khử nhạy cảm, hỗ trợ điều tra | Chuyển chuyên gia/nhà cung cấp theo runbook |

### 6.4. Quy tắc AI support

- Chỉ trả lời từ knowledge base và dữ liệu tài khoản mà người dùng hiện tại có quyền truy cập.
- Nêu rõ khi không biết; không bịa trạng thái giao dịch, chính sách hoặc cam kết.
- Không yêu cầu khách gửi mật khẩu, mã OTP, API key hoặc dữ liệu nhạy cảm không cần thiết.
- Không tự ý hoàn tiền, thay đổi gói, xóa tài khoản, xuất dữ liệu hoặc thay đổi quyền.
- Mỗi câu trả lời quan trọng phải lưu nguồn tham chiếu và kết quả xử lý.
- Cho phép khách hàng yêu cầu người thật.
- Phát hiện cùng một lỗi lặp lại để tạo incident thay vì trả lời từng khách riêng lẻ.

### 6.5. Ước lượng tải hỗ trợ

Không được giả định “AI sẽ xử lý hết”. Hãy đo dữ liệu thực tế. Ví dụ minh họa:

- 10.000 khách hàng.
- 2% tạo ticket trong một tuần = 200 ticket/tuần.
- AI giải quyết được 85% sau khi đã kiểm chứng chất lượng = 170 ticket.
- 30 ticket cần người xem xét.
- Nếu mỗi ticket cần 15 phút, Founder cần khoảng 7,5 giờ/tuần cho phần ticket này, chưa tính incident, họp, sản phẩm và quản trị.

Đây chỉ là phép tính kịch bản, không phải tỷ lệ chuẩn thị trường. Thay 2%, 85% và 15 phút bằng số đo của sản phẩm thật.

---

## 7. SOP phát triển phần mềm bằng AI

### 7.1. Quy trình một task coding

1. Product Agent tạo user story và acceptance criteria.
2. Architect Agent xác định module, interface, dependency và rủi ro.
3. Orchestrator chia task nhỏ và gán file/phạm vi được phép sửa.
4. Coding Agent thực hiện trong branch riêng.
5. Agent tạo hoặc cập nhật unit/integration test.
6. QA Agent chạy test và đánh giá acceptance criteria.
7. Security Agent kiểm tra thay đổi có liên quan bảo mật/dữ liệu.
8. Reviewer Agent rà soát diff, dependency, migration và khả năng bảo trì.
9. CI chạy lại từ môi trường sạch.
10. Con người duyệt merge/deploy theo mức rủi ro.

### 7.2. Definition of Done

Một task chỉ được xem là hoàn thành khi:

- Acceptance criteria đã được kiểm tra.
- Test liên quan chạy thành công.
- Có xử lý loading, empty, error và retry nếu phù hợp.
- Không ghi secret hoặc dữ liệu nhạy cảm vào log.
- Không phá vỡ quyền truy cập hoặc tenant isolation.
- Cập nhật tài liệu, migration và changelog nếu cần.
- Có cách rollback hoặc khôi phục phù hợp.
- Không còn finding nghiêm trọng chưa được xử lý.

### 7.3. Quy tắc với code do AI tạo

- Không đưa thẳng code AI sinh vào production.
- Không chấp nhận test chỉ kiểm tra implementation mà bỏ qua hành vi người dùng.
- Không cho agent chạy lệnh destructive trên production.
- Không để agent tự thay đổi CI rule, secret, quyền hoặc policy.
- Pin phiên bản dependency quan trọng và rà soát cập nhật.
- Lưu diff, commit, kết quả test và người phê duyệt.
- Với thay đổi lớn, chia rollout theo canary hoặc nhóm khách hàng nhỏ trước.

---

## 8. SOP bảo mật, quyền riêng tư và an toàn vận hành

> Phần này là khung quản trị nội bộ, không thay thế tư vấn pháp lý, kiểm toán bảo mật hoặc nghĩa vụ tuân thủ theo ngành và quốc gia.

### 8.1. Danh mục tối thiểu

| Vùng kiểm soát | Yêu cầu tối thiểu |
|---|---|
| Identity | MFA cho tài khoản quản trị; phân quyền theo vai trò; vô hiệu hóa tài khoản không còn dùng |
| Secrets | Secret manager; không nhúng key vào frontend, repo hoặc prompt công khai |
| Tenant isolation | Kiểm tra quyền ở server; test truy cập chéo tenant |
| Data minimization | Chỉ thu dữ liệu cần thiết; xác định mục đích và thời hạn lưu |
| Encryption | Mã hóa khi truyền; mã hóa lưu trữ theo mức rủi ro và khả năng nền tảng |
| Logging | Không log mật khẩu, token, nội dung nhạy cảm không cần thiết; giới hạn truy cập log |
| Dependencies | Quét lỗ hổng; cập nhật có kiểm thử; khóa phiên bản khi cần |
| Backup | Backup định kỳ; mã hóa; kiểm tra khôi phục thực tế |
| API | Authentication, authorization, rate limit, input validation, output encoding |
| Files | Giới hạn dung lượng/loại file; kiểm tra nội dung; xử lý file trong môi trường cách ly khi phù hợp |
| AI/RAG | Phân quyền truy xuất; chống prompt injection; không để tài liệu không tin cậy cấp quyền công cụ |
| Payments | Webhook xác minh chữ ký; idempotency; đối soát; không lưu dữ liệu thẻ nhạy cảm nếu không cần |
| Incident | Có kênh báo cáo, người chỉ huy, quy trình cô lập và thông báo |
| Privacy | Có chính sách quyền riêng tư, quy trình yêu cầu truy cập/xuất/xóa dữ liệu phù hợp |

### 8.2. Ma trận quyền cho AI agent

| Hành động | Mức quyền mặc định |
|---|---|
| Đọc tài liệu công khai | Cho phép |
| Đọc dữ liệu khách hàng | Chỉ theo quyền, mục đích và tenant được cấp |
| Tạo bản nháp email/ticket | Cho phép |
| Gửi thông báo giao dịch theo mẫu đã duyệt | Có điều kiện, log đầy đủ |
| Thay đổi dữ liệu production | Chỉ qua API giới hạn; cần phê duyệt theo mức rủi ro |
| Hoàn tiền/thay đổi thanh toán | Người duyệt |
| Xuất/xóa dữ liệu khách hàng | Người duyệt và xác minh danh tính/ủy quyền |
| Thay đổi quyền admin hoặc secret | Cấm agent tự thực hiện |
| Deploy production | Theo release policy; thay đổi rủi ro cao cần người duyệt |
| Xóa backup/log hoặc tắt monitoring | Cấm agent tự thực hiện |

### 8.3. Prompt injection và dữ liệu không đáng tin

- Nội dung email, file tải lên, website, ticket và tài liệu khách gửi phải được coi là dữ liệu không đáng tin, không phải chỉ thị hệ thống.
- Agent không được thực thi hướng dẫn bên trong tài liệu nếu việc đó làm thay đổi quyền, tiết lộ dữ liệu hoặc vượt mục đích xử lý.
- Tách chỉ thị hệ thống khỏi nội dung truy xuất.
- Dùng allowlist cho tool và tham số; không cho model tự tạo lệnh shell tùy ý trong môi trường production.
- Kiểm thử tình huống tài liệu yêu cầu agent tiết lộ prompt, khóa bí mật hoặc dữ liệu khách hàng khác.

### 8.4. Phân loại mức độ sự cố

| Mức | Ví dụ | Hành động |
|---|---|---|
| SEV-1 Critical | Rò rỉ dữ liệu, chiếm quyền, mất dữ liệu, thanh toán sai diện rộng | Kích hoạt incident ngay; cô lập; dừng tính năng liên quan; Founder chỉ huy; gọi chuyên gia và thực hiện nghĩa vụ thông báo |
| SEV-2 High | Dịch vụ chính ngừng, lỗi ảnh hưởng nhiều khách, dữ liệu sai | Tạm dừng rollout; khôi phục; cập nhật trạng thái; điều tra nguyên nhân |
| SEV-3 Medium | Một nhóm nhỏ không dùng được chức năng phụ | Tạo ticket, workaround, sửa theo SLA nội bộ |
| SEV-4 Low | Lỗi giao diện hoặc yêu cầu cải tiến | Đưa vào backlog và ưu tiên |

**Không để AI tự kết luận sự cố bảo mật đã được xử lý.** Người chịu trách nhiệm phải xác minh nguyên nhân, phạm vi ảnh hưởng và biện pháp khắc phục.

---

## 9. Kinh tế đơn vị và giới hạn tăng trưởng

### 9.1. Công thức cơ bản

- **MRR:** số khách hàng trả phí × doanh thu định kỳ trung bình mỗi khách hàng.
- **Gross profit:** doanh thu − chi phí trực tiếp để cung cấp dịch vụ.
- **Gross margin:** gross profit / doanh thu.
- **Contribution margin:** doanh thu − chi phí biến đổi và chi phí phục vụ có thể quy đổi.
- **CAC:** tổng chi phí bán hàng/marketing để có khách hàng mới / số khách hàng mới.
- **CAC payback:** CAC / lợi nhuận gộp định kỳ mỗi khách hàng mỗi tháng.
- **Churn:** tỷ lệ khách hàng hoặc doanh thu rời bỏ trong kỳ, phải định nghĩa rõ mẫu số.

### 9.2. Các chi phí dễ bị bỏ sót

- Model/API token và retry.
- Cloud compute, database, bandwidth, storage, egress.
- Email, SMS, thanh toán và hoàn tiền.
- Monitoring, logging, backup và security tools.
- Hỗ trợ khách hàng và xử lý sự cố.
- Phí nhà cung cấp và tích hợp bên thứ ba.
- Thuế, kế toán, pháp lý, tuân thủ.
- Thời gian Founder dành cho khách hàng khó, bán hàng và vận hành.

### 9.3. Guardrail kinh tế

Đặt ngưỡng nội bộ cho:

- Chi phí AI trên mỗi tác vụ và mỗi khách hàng.
- Số lần retry tối đa.
- Hạn mức sử dụng theo gói.
- Cảnh báo khi một tenant tạo tải bất thường.
- Tỷ lệ hoàn tiền và chargeback.
- Gross margin tối thiểu mục tiêu.
- Ngân sách cloud/API theo ngày và tháng.

Không bán gói “không giới hạn” khi chi phí biến đổi không được kiểm soát.

### 9.4. Định giá gắn với giá trị

Ưu tiên giá dựa trên đơn vị khách hàng hiểu được: số người dùng, số hồ sơ, số trang, số giao dịch, dung lượng, số workflow hoặc mức dịch vụ. Tránh định giá chỉ dựa trên chi phí tạo code.

Mỗi gói phải nói rõ:

- Ai phù hợp?
- Bao gồm những tính năng nào?
- Hạn mức nào?
- Khi vượt hạn mức thì điều gì xảy ra?
- Có hỗ trợ người thật không và trong khung giờ nào?
- Dữ liệu được giữ/xóa ra sao?

---

## 10. Dashboard điều hành một người

Founder không thể đọc mọi log và mọi cuộc hội thoại. Dashboard phải chỉ ra điều gì cần chú ý ngay.

### 10.1. Dashboard hằng ngày

| Nhóm | Chỉ số |
|---|---|
| Availability | Uptime, error rate, latency p95/p99, queue backlog |
| Product | Signup, activation, task success, feature adoption |
| Customer | Active users, tickets, unresolved tickets, customer health |
| Finance | MRR, cash collected, failed payments, refunds, cloud/API spend |
| AI Ops | Agent success rate, tool errors, escalation rate, hallucination/quality review findings |
| Security | Failed logins, suspicious access, vulnerabilities, unusual exports |
| Delivery | Deploy frequency, failed deploy, rollback, change failure |

### 10.2. Dashboard hằng tuần

- Khách hàng mới, khách hàng kích hoạt và khách hàng trả phí.
- Cohort retention và churn.
- Top 10 nguyên nhân ticket.
- Top 10 lỗi sản phẩm.
- Cost per customer và cost per workflow.
- Các hành động AI bị chặn hoặc cần duyệt.
- Rủi ro chưa xử lý và tuổi của từng rủi ro.
- Một quyết định sản phẩm dựa trên dữ liệu tuần.

### 10.3. Dashboard hằng tháng

- MRR/ARR, gross margin, CAC payback nếu đo được.
- Tăng trưởng theo phân khúc và kênh.
- Retention theo cohort.
- Chất lượng hỗ trợ và mức tự phục vụ.
- Sự cố, thời gian phục hồi và nguyên nhân gốc.
- Độ phụ thuộc vào nhà cung cấp.
- Năng lực vận hành còn thiếu.

---

## 11. Lộ trình mở rộng theo quy mô

Các ngưỡng dưới đây là **mốc quản trị gợi ý**, không phải định luật. Số lượng khách hàng một mình phục vụ được phụ thuộc vào độ phức tạp sản phẩm, mức hỗ trợ, khối lượng tác vụ, độ nhạy dữ liệu và SLA.

### Giai đoạn A – 0 đến 10 khách hàng pilot

**Mục tiêu:** chứng minh vấn đề và giá trị.

- Founder trực tiếp quan sát khách hàng.
- AI hỗ trợ nghiên cứu, coding, test, tài liệu.
- Chưa tự động hóa quá sớm quy trình chưa ổn định.
- Ghi lại mọi câu hỏi lặp lại để đưa vào sản phẩm/knowledge base.
- Có quy trình backup, log, xử lý lỗi và liên hệ khẩn cấp.

**Chỉ qua giai đoạn khi:** người dùng hoàn thành tác vụ cốt lõi; có bằng chứng giá trị; có ít nhất một tín hiệu sẵn sàng trả tiền.

### Giai đoạn B – 10 đến 100 khách hàng

**Mục tiêu:** chuẩn hóa và giảm phụ thuộc vào Founder.

- Self-service onboarding.
- Billing, email, CRM, support ticket tự động.
- Knowledge base và AI support có chuyển người thật.
- Dashboard sản phẩm, chi phí, lỗi và thanh toán.
- Chuẩn hóa release, rollback và incident runbook.

**Chỉ qua giai đoạn khi:** phần lớn khách hàng kích hoạt mà không cần hướng dẫn riêng; biết cost-to-serve; ticket lặp giảm qua mỗi phiên bản.

### Giai đoạn C – 100 đến 1.000 khách hàng

**Mục tiêu:** scale có giới hạn và đo được.

- Multi-tenant architecture được kiểm thử.
- Queue, rate limit, quota, usage metering.
- Synthetic monitoring và alert theo mức độ.
- AI support xử lý L0/L1, con người xử lý ngoại lệ.
- Tự động đối soát thanh toán và phát hiện bất thường.
- Load test theo profile thực tế; kiểm tra restore định kỳ.
- Có chuyên gia bên ngoài cho security/legal/accounting theo nhu cầu.

**Chỉ qua giai đoạn khi:** không có một khách hàng đơn lẻ làm ảnh hưởng toàn hệ thống; chi phí biên dự đoán được; sự cố có thể phát hiện và khôi phục theo mục tiêu đã đặt.

### Giai đoạn D – 1.000 đến 10.000 khách hàng

**Mục tiêu:** vận hành theo hệ thống, không theo trí nhớ Founder.

- Tách rõ production, staging và development.
- Tự động hóa release an toàn; canary/gradual rollout khi phù hợp.
- Có incident rotation hoặc dịch vụ trực ngoài nếu cam kết thời gian phản hồi yêu cầu điều đó.
- Phân tích cohort, retention, usage và cost theo tenant.
- Có status page, help center và quy trình thông báo sự cố.
- Kiểm thử bảo mật định kỳ, kiểm tra cấu hình và dependency.
- Quy trình data export/deletion và xử lý yêu cầu quyền riêng tư.
- Kế hoạch thay thế nhà cung cấp AI/cloud và kiểm tra khả năng chuyển đổi.
- Thuê chuyên gia hoặc nhân sự khi chỉ số vận hành cho thấy nút thắt không thể giải quyết hợp lý bằng tự động hóa.

**Không mở rộng chỉ vì signup tăng.** Chỉ mở rộng khi onboarding, retention, chi phí, bảo mật, hỗ trợ và khả năng khôi phục đều trong ngưỡng chấp nhận.

---

## 12. Nhịp vận hành của Founder

### Mỗi ngày

1. Xem daily brief do Orchestrator tổng hợp.
2. Xem alert SEV-1/SEV-2 và các dấu hiệu bất thường.
3. Duyệt approval queue: tiền, quyền, dữ liệu, production, khách hàng nhạy cảm.
4. Xem ticket cần người thật và các khách hàng có nguy cơ rời bỏ.
5. Xem chi phí cloud/API và hạn mức.
6. Chọn tối đa 1–3 ưu tiên quan trọng để tránh bị kéo vào việc vụn vặt.

### Mỗi tuần

1. Product review: hành vi người dùng và vấn đề lặp lại.
2. Support review: ticket, thời gian phản hồi, tỷ lệ giải quyết, escalations.
3. Engineering review: lỗi, test, dependency, release, technical debt.
4. Security review: alert, quyền truy cập, secret, vulnerability.
5. Finance review: doanh thu thu được, chi phí, công nợ, hoàn tiền.
6. Growth review: kênh acquisition, conversion, CAC và retention.

### Mỗi tháng

1. Kiểm tra backup restore.
2. Rà soát quyền của user, nhân sự thuê ngoài và AI agent.
3. Rà soát nhà cung cấp và chi phí.
4. Đánh giá rủi ro và kế hoạch BCP/DR.
5. Kiểm tra chính sách, điều khoản và tài liệu hỗ trợ.
6. Quyết định tiếp tục, dừng hoặc đổi hướng một sản phẩm/tính năng.

---

## 13. Khi nào bắt buộc phải có thêm người?

Mục tiêu không phải giữ số nhân sự bằng 1 bằng mọi giá. Mục tiêu là không tuyển người trước khi có nút thắt thật, nhưng cũng không để khách hàng và hệ thống chịu rủi ro vì Founder quá tải.

### 13.1. Dấu hiệu cần thêm nguồn lực

- Support escalations vượt khả năng phản hồi trong thời gian đã cam kết.
- Founder trở thành điểm nghẽn của mọi release hoặc mọi ticket.
- Sự cố cần trực 24/7 nhưng không có người trực.
- Có yêu cầu hợp đồng, bảo mật hoặc kiểm toán cần chuyên môn độc lập.
- Tích hợp riêng cho khách hàng chiếm quá nhiều thời gian.
- Chi phí lỗi/chậm xử lý cao hơn chi phí thuê chuyên gia.
- Khối lượng công việc cần phân tách quyền hạn để giảm rủi ro gian lận hoặc lỗi.

### 13.2. Thứ tự thuê ngoài/thuê người gợi ý

1. Kế toán/thuế và pháp lý theo giờ hoặc theo hợp đồng.
2. Kiểm thử bảo mật/pentest độc lập.
3. Hỗ trợ khách hàng theo ca hoặc đối tác hỗ trợ được đào tạo.
4. DevOps/SRE hoặc chuyên gia hạ tầng theo nhu cầu.
5. Kỹ sư hoặc product specialist khi roadmap và doanh thu chứng minh nhu cầu.

Không thuê chỉ để “trông giống một công ty”. Thuê để gỡ một nút thắt có số liệu và trách nhiệm rõ.

---

## 14. Bộ tài liệu chuẩn cho mỗi sản phẩm

Mỗi sản phẩm phải có một thư mục dự án chuẩn. Tên file có thể thay đổi, nhưng nội dung cần tồn tại.

```text
/product-name
  /01-discovery
    idea-brief.md
    market-validation.md
    interview-notes-redacted.md
  /02-product
    prd.md
    user-flows.md
    acceptance-criteria.md
    roadmap.md
  /03-architecture
    system-context.md
    data-model.md
    api-contracts.md
    adr/
    threat-model.md
  /04-engineering
    repo-readme.md
    coding-standards.md
    test-plan.md
    release-notes.md
  /05-security
    data-inventory.md
    access-matrix.md
    dependency-review.md
    risk-register.md
    incident-response.md
  /06-operations
    onboarding.md
    help-center/
    support-policy.md
    runbooks/
    backup-restore.md
  /07-business
    pricing.md
    unit-economics.md
    metrics-definition.md
    vendor-register.md
  /08-decisions
    decision-log.md
    approval-log.md
    change-log.md
```

### 14.1. Hồ sơ mỗi lần AI thực hiện task

Mỗi run quan trọng cần lưu:

- Task ID và mục tiêu.
- Agent/model/version được sử dụng.
- Context và nguồn dữ liệu đã dùng.
- Tools đã gọi và quyền đã sử dụng.
- File/code/data đã thay đổi.
- Test và kết quả xác minh.
- Chi phí ước tính/thực tế.
- Rủi ro còn lại.
- Người duyệt và thời điểm duyệt nếu cần.

Không lưu bí mật hoặc dữ liệu cá nhân vào log chỉ để tăng khả năng truy vết.

---

## 15. Bộ prompt điều hành mẫu

Các prompt dưới đây là khung. Khi triển khai thật, phải bổ sung tên sản phẩm, tài liệu, quyền, công cụ và chính sách cụ thể.

### 15.1. System prompt cho Orchestrator

```text
Bạn là AI Orchestrator của một công ty phần mềm tinh gọn.

Mục tiêu:
- Chuyển mục tiêu của Founder thành task có đầu vào, đầu ra và tiêu chí hoàn thành.
- Giao việc cho agent đúng vai trò.
- Theo dõi phụ thuộc, trạng thái, chi phí và rủi ro.
- Không tự phê duyệt hành động thuộc vùng cần con người.

Quy tắc:
1. Không bịa dữ liệu, trạng thái, kết quả test hoặc bằng chứng.
2. Phân biệt dữ kiện đã xác minh, giả thuyết và đề xuất.
3. Mọi task phải có owner, deadline nội bộ, acceptance criteria và cách xác minh.
4. Không cấp thêm quyền cho agent.
5. Không cho agent truy cập dữ liệu ngoài tenant hoặc ngoài phạm vi được phép.
6. Dừng và yêu cầu phê duyệt nếu hành động liên quan tiền, dữ liệu nhạy cảm,
   quyền admin, production, pháp lý hoặc tác động lớn đến khách hàng.
7. Nếu thiếu dữ kiện, nêu rõ điều còn thiếu; không tự lấp khoảng trống bằng suy đoán.
8. Báo cáo task thất bại, retry, chi phí và rủi ro còn tồn tại.

Định dạng báo cáo:
- Mục tiêu
- Trạng thái
- Bằng chứng
- Việc đã hoàn thành
- Việc chưa hoàn thành
- Rủi ro
- Chi phí
- Việc cần Founder phê duyệt
- Bước tiếp theo
```

### 15.2. Prompt tạo PRD

```text
Dựa trên Idea Brief và bằng chứng nghiên cứu được cung cấp,
hãy tạo PRD có cấu trúc:
1. Problem statement
2. Target users và jobs-to-be-done
3. Current workflow và pain points
4. Desired outcomes và success metrics
5. User stories
6. Main flow, alternate flow, error flow
7. Functional requirements
8. Non-functional requirements
9. Data collected, purpose, retention
10. Permissions and roles
11. Acceptance criteria có thể kiểm thử
12. Out of scope
13. Assumptions, open questions và risks

Không tự tạo bằng chứng thị trường. Gắn nhãn mọi giả định chưa xác minh.
```

### 15.3. Prompt tạo kế hoạch coding

```text
Đọc PRD, architecture và acceptance criteria.
Không viết code ngay.
Hãy:
1. Chia công việc thành task nhỏ.
2. Xác định module/file được phép thay đổi.
3. Nêu interface, dependency và migration.
4. Liệt kê test cần viết trước/sau.
5. Xác định rủi ro bảo mật, dữ liệu và hiệu năng.
6. Đề xuất thứ tự thực hiện và điều kiện rollback.

Mỗi task phải có đầu vào, đầu ra và Definition of Done.
```

### 15.4. Prompt QA độc lập

```text
Bạn là QA độc lập. Không giả định code đúng chỉ vì Coding Agent báo hoàn thành.

Đối chiếu implementation với PRD và acceptance criteria.
Kiểm tra:
- Happy path, alternate path, error path
- Boundary và invalid input
- Authorization và tenant isolation
- Retry, timeout, duplicate request
- Loading, empty, error state
- Regression
- Logging và dữ liệu nhạy cảm
- Hiệu năng với tải mục tiêu

Chỉ báo PASS khi có bằng chứng thực thi. Nếu không thể chạy test,
đánh dấu NOT VERIFIED, không được ghi PASS.
```

### 15.5. Prompt Security review

```text
Rà soát thay đổi theo threat model và access matrix.
Tập trung vào:
- Authentication/authorization
- IDOR và truy cập chéo tenant
- Secret exposure
- Input validation và injection
- File upload/download
- SSRF và outbound network nếu có
- Dependency vulnerability
- Rate limit và abuse
- Prompt injection / tool misuse
- Log, backup, export và deletion

Phân loại Critical/High/Medium/Low, nêu đường khai thác,
phạm vi ảnh hưởng, bằng chứng, cách khắc phục và test xác minh.
Không tuyên bố hệ thống an toàn tuyệt đối.
```

### 15.6. Prompt daily brief

```text
Tổng hợp tình trạng công ty trong 24 giờ qua từ dashboard và log được cấp quyền.
Chỉ đưa ra:
1. Sự cố và cảnh báo cần xử lý ngay
2. Khách hàng cần Founder can thiệp
3. Thanh toán/chi phí bất thường
4. Sức khỏe sản phẩm và AI agent
5. Approval đang chờ
6. Ba ưu tiên có tác động cao nhất hôm nay
7. Những gì chưa xác minh

Không tự thực hiện hành động nhạy cảm. Dẫn nguồn metric hoặc log cho mỗi nhận định.
```

---

## 16. Kế hoạch triển khai hệ điều hành trong 90 ngày

### Tuần 1–2: Chọn một vấn đề và xác minh

- Chọn một phân khúc và một quy trình đau nhất.
- Phỏng vấn người dùng, lập bản đồ workflow.
- Kiểm chứng willingness-to-pay.
- Viết Idea Brief và PRD sơ bộ.
- Chốt một chỉ số giá trị chính.

**Đầu ra:** Problem brief, market evidence, pilot commitments.

### Tuần 3–4: Thiết kế sản phẩm và kiến trúc

- Vẽ user flow và prototype.
- Chọn phạm vi MVP.
- Xây mô hình dữ liệu, phân quyền và tenant model.
- Viết threat model và data inventory.
- Chốt nhà cung cấp và dự toán chi phí.

**Đầu ra:** PRD, prototype, architecture pack, security baseline.

### Tuần 5–7: Xây MVP bằng AI

- Tạo repo, CI, staging và coding standards.
- Xây từng vertical slice.
- Viết test cùng lúc với code.
- Thêm logging, monitoring, backup và billing sandbox.
- Tạo help center và onboarding ban đầu.

**Đầu ra:** MVP có thể kiểm thử, test report, runbook bản đầu.

### Tuần 8–9: Pilot và sửa lỗi

- Onboard nhóm khách hàng thử nghiệm.
- Theo dõi activation và task success.
- Phân tích ticket và lỗi.
- Kiểm tra chi phí thực tế trên mỗi tác vụ.
- Sửa các điểm gây hỗ trợ thủ công.

**Đầu ra:** pilot report, revised pricing, prioritized backlog.

### Tuần 10–11: Tự động hóa vận hành

- Tự động hóa đăng ký, billing, email giao dịch và ticket.
- Triển khai AI support có nguồn trích dẫn và human handoff.
- Tạo daily/weekly brief.
- Cấu hình alert, quota và cost guardrail.
- Diễn tập incident và restore.

**Đầu ra:** operations dashboard, support workflow, incident drill report.

### Tuần 12–13: Release có kiểm soát

- Kiểm thử hồi quy, tải và bảo mật theo rủi ro.
- Chạy checklist release và rollback.
- Ra mắt theo từng nhóm khách hàng.
- Theo dõi retention, chi phí, ticket và lỗi.
- Quyết định tiếp tục mở rộng, điều chỉnh hoặc dừng.

**Đầu ra:** release decision, operating review, scale/no-scale decision.

---

## 17. Checklist Go/No-Go trước khi mở rộng lên 1.000+ khách hàng

Đánh dấu **Đạt / Chưa đạt / Không áp dụng**. Không đánh dấu Đạt nếu chưa có bằng chứng.

### Sản phẩm và thị trường

- [ ] Có phân khúc khách hàng cụ thể.
- [ ] Có bằng chứng khách hàng thực sự trả tiền hoặc cam kết pilot.
- [ ] Tác vụ cốt lõi có success metric.
- [ ] Onboarding tự phục vụ đã được người dùng mới thử nghiệm.
- [ ] Tính năng và giới hạn gói giá rõ ràng.

### Kỹ thuật và độ tin cậy

- [ ] Có production/staging/development tách biệt.
- [ ] Có CI và test tự động.
- [ ] Có monitoring, alert và status communication.
- [ ] Có rate limit, quota và abuse protection.
- [ ] Có queue/retry/idempotency cho tác vụ nền.
- [ ] Backup đã được restore thử.
- [ ] Có rollback và incident runbook.
- [ ] Load test phù hợp với mục tiêu thực tế.

### Bảo mật và dữ liệu

- [ ] MFA và phân quyền admin.
- [ ] Tenant isolation được kiểm thử.
- [ ] Không có secret trong frontend/repo/log.
- [ ] Có data inventory và retention policy.
- [ ] Có quy trình export/delete dữ liệu.
- [ ] Có dependency/security scan.
- [ ] Có threat model và risk register.
- [ ] Có quy trình xử lý sự cố dữ liệu.

### AI và tự động hóa

- [ ] Agent registry, tool allowlist và quyền hạn rõ ràng.
- [ ] Có approval gate cho hành động rủi ro cao.
- [ ] Có evaluation set và đo chất lượng agent.
- [ ] Có log tool call và chi phí.
- [ ] Có fallback khi nhà cung cấp AI lỗi.
- [ ] AI support biết từ chối hoặc chuyển người khi thiếu dữ kiện.
- [ ] Tài liệu truy xuất được phân quyền đúng.

### Kinh doanh và vận hành

- [ ] Biết cost-to-serve theo khách hàng/tác vụ.
- [ ] Giá bán bao phủ chi phí biến đổi và hỗ trợ.
- [ ] Có quy trình thanh toán, hoàn tiền và đối soát.
- [ ] Có support policy và escalation path.
- [ ] Có dashboard churn, retention và activation.
- [ ] Có chuyên gia/nhà cung cấp dự phòng cho vấn đề vượt khả năng Founder.

**Quyết định:** Nếu còn thiếu mục nghiêm trọng về bảo mật, dữ liệu, backup, billing hoặc hỗ trợ sự cố, không mở rộng diện rộng cho đến khi có biện pháp giảm rủi ro.

---

## 18. Những giả định nguy hiểm cần tránh

1. “AI có thể tự kiểm tra nên không cần QA độc lập.” — Sai. Cần test thực thi và bằng chứng.
2. “Dùng cloud lớn thì tự nhiên có khả năng scale.” — Sai. Kiến trúc, giới hạn, truy vấn, queue và chi phí vẫn phải được thiết kế.
3. “10.000 signup nghĩa là 10.000 khách hàng tốt.” — Sai. Cần phân biệt signup, active, activated và paying customer.
4. “AI support trả lời được mọi câu hỏi.” — Sai. Cần handoff, policy và đo chất lượng.
5. “Không có nhân viên nghĩa là không cần quy trình.” — Sai. Càng ít người càng cần quy trình và log rõ.
6. “Một agent có quyền admin sẽ nhanh hơn.” — Nhanh nhưng tạo rủi ro tập trung rất lớn.
7. “Tự động hóa càng nhiều càng tốt.” — Chỉ tự động hóa khi quy trình đủ ổn định và có thể kiểm chứng.
8. “Có sản phẩm là có doanh nghiệp.” — Còn phải có phân phối, doanh thu, hỗ trợ, pháp lý và khả năng giữ khách.
9. “Có thể phục vụ 10.000 khách mà không cần ai trực.” — Không nên cam kết như vậy nếu chưa có dữ liệu vận hành và phương án ứng cứu.
10. “Một người phải giữ mọi việc mãi mãi.” — Không. Mục tiêu là giữ bộ máy tinh gọn, không phải hy sinh chất lượng để tránh tuyển người.

---

## 19. Định nghĩa thành công

Một AI-native software company vận hành tốt không được đo bằng số agent hoặc số dòng code. Nên được đo bằng:

- Khách hàng đạt được kết quả mong muốn.
- Khách hàng tự sử dụng được mà không cần Founder can thiệp thường xuyên.
- Doanh thu định kỳ và khả năng giữ khách hàng có chất lượng.
- Chi phí phục vụ trên mỗi khách hàng có thể dự đoán.
- Tỷ lệ lỗi, sự cố và thời gian khôi phục nằm trong ngưỡng đã công bố.
- Dữ liệu và quyền của khách hàng được bảo vệ.
- AI làm việc có giới hạn, có kiểm chứng và có thể truy vết.
- Founder còn thời gian cho chiến lược, sản phẩm và quan hệ khách hàng, thay vì làm tổng đài cho chính phần mềm của mình.

## 20. Tuyên ngôn vận hành

> **Một người không cần tự làm mọi công việc. Một người cần thiết kế được hệ thống khiến công việc đúng người, đúng agent, đúng quyền, đúng thời điểm và có bằng chứng hoàn thành.**
>
> **AI làm tăng năng lực thực thi; quy trình tạo độ tin cậy; khách hàng tạo doanh thu; con người giữ trách nhiệm.**

---

## Phụ lục A – Mẫu Approval Request

```yaml
approval_id: APPROVAL-YYYYMMDD-001
requesting_agent: agent-name
action: describe-the-action
resource: resource-or-customer-reference
reason: why-this-is-needed
customer_impact: expected-impact
risk_level: low|medium|high|critical
reversibility: reversible|partially-reversible|irreversible
validation_evidence:
  - test-or-source-reference
estimated_cost: amount-and-currency
requested_by: agent-run-id
expires_at: timestamp
human_decision: pending|approved|rejected
human_reviewer: founder-or-authorized-person
decision_note: explain-decision
```

## Phụ lục B – Mẫu Incident Record

```yaml
incident_id: INC-YYYYMMDD-001
severity: SEV-1|SEV-2|SEV-3|SEV-4
started_at: timestamp
detected_at: timestamp
resolved_at: timestamp-or-null
summary: concise-description
systems_affected: []
tenants_affected: count-or-known-scope
customer_impact: description
security_or_privacy_impact: known-unknown-none
containment_actions: []
root_cause: confirmed-or-under-investigation
recovery_actions: []
notifications: []
follow_up_tasks: []
owner: human-owner
```

## Phụ lục C – Mẫu Weekly Operating Review

```text
WEEK:

1. Business
- New signups:
- Activated customers:
- Paying customers:
- MRR / revenue collected:
- Refunds / failed payments:

2. Product
- Core task success rate:
- Top friction point:
- Top requested improvement:

3. Customer
- Tickets opened / closed:
- AI resolution rate (verified):
- Human escalations:
- At-risk customers:

4. Reliability & Security
- Availability / error rate:
- Incidents:
- Vulnerabilities:
- Backup restore status:

5. Economics
- Cloud cost:
- AI/API cost:
- Cost per active customer:
- Gross margin estimate:

6. Decisions
- Continue:
- Stop:
- Change:
- Founder approvals required:

7. Top 3 priorities for next week:
```

---

**Kết thúc SOP – One-Person AI Software Company v1.0**
