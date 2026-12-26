import React, { useState } from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { validateRequirementInput, validateTaskInput } from '../domain/sopEngine';
import type {
  BuildTaskItem,
  MoSCoW,
  ReqType,
  RequirementItem,
  SopProject,
} from '../types/sop';

interface BuildBacklogViewProps {
  project: SopProject;
  onAddRequirement: (req: RequirementItem) => void;
  onDeleteRequirement: (reqId: string) => void;
  onAddTask: (task: BuildTaskItem) => void;
  onUpdateTaskStatus: (taskId: string, status: BuildTaskItem['status']) => void;
  onDeleteTask: (taskId: string) => void;
}

const MOSCOW_LABELS: Record<MoSCoW, string> = {
  must: 'Bắt buộc (Must)',
  should: 'Nên có (Should)',
  could: 'Có thể (Could)',
  wont: 'Chưa làm (Won\'t)',
};

const TASK_STATUS_LABELS: Record<BuildTaskItem['status'], string> = {
  todo: 'Chờ làm',
  doing: 'Đang làm',
  done: 'Hoàn thành',
};

export const BuildBacklogView: React.FC<BuildBacklogViewProps> = ({
  project,
  onAddRequirement,
  onDeleteRequirement,
  onAddTask,
  onUpdateTaskStatus,
  onDeleteTask,
}) => {
  const [moscowFilter, setMoscowFilter] = useState<'all' | MoSCoW>('all');

  // Requirement form state
  const [reqId, setReqId] = useState('');
  const [reqType, setReqType] = useState<ReqType>('FR');
  const [reqTitle, setReqTitle] = useState('');
  const [reqMoscow, setReqMoscow] = useState<MoSCoW>('must');
  const [reqAc, setReqAc] = useState('');
  const [reqError, setReqError] = useState<string | null>(null);

  // Task form state
  const [taskId, setTaskId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskModule, setTaskModule] = useState('');
  const [taskFiles, setTaskFiles] = useState('');
  const [taskDoNotTouch, setTaskDoNotTouch] = useState('');
  const [taskAc, setTaskAc] = useState('');
  const [taskTestCmd, setTaskTestCmd] = useState('npm run lint && npm run build');
  const [taskError, setTaskError] = useState<string | null>(null);

  const filteredReqs =
    moscowFilter === 'all'
      ? project.requirements
      : project.requirements.filter((r) => r.moscow === moscowFilter);

  const handleCreateRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateRequirementInput(
      { id: reqId, title: reqTitle, acceptanceCriteria: reqAc },
      project.requirements.map((r) => r.id)
    );
    if (err) {
      setReqError(err);
      return;
    }
    onAddRequirement({
      id: reqId.trim().toUpperCase(),
      type: reqType,
      title: reqTitle.trim(),
      moscow: reqMoscow,
      acceptanceCriteria: reqAc.trim(),
      clarified: true,
    });
    setReqId('');
    setReqTitle('');
    setReqAc('');
    setReqError(null);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateTaskInput(
      { id: taskId, title: taskTitle, acceptanceCriteria: taskAc },
      project.tasks.map((t) => t.id)
    );
    if (err) {
      setTaskError(err);
      return;
    }
    onAddTask({
      id: taskId.trim().toUpperCase(),
      title: taskTitle.trim(),
      moduleName: taskModule.trim() || 'src/modules/core',
      goal: taskTitle.trim(),
      targetFiles: taskFiles.trim() || 'Đang xác định',
      doNotTouch: taskDoNotTouch.trim() || 'Các module ngoài phạm vi',
      acceptanceCriteria: taskAc.trim(),
      testCommand: taskTestCmd.trim() || 'npm run lint',
      checkpointTag: `chk-${taskId.trim().toLowerCase()}`,
      status: 'todo',
    });
    setTaskId('');
    setTaskTitle('');
    setTaskModule('');
    setTaskFiles('');
    setTaskDoNotTouch('');
    setTaskAc('');
    setTaskError(null);
  };

  return (
    <div className="space-y-8">
      {/* Gate 2: PRD & Requirements Traceability */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900 md:text-xl">
              Cổng 2: Danh sách Yêu cầu PRD & MoSCoW
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Mỗi yêu cầu FR/NFR có ID duy nhất, mức ưu tiên và tiêu chí nghiệm thu truy vết được tới Test Case.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 self-start">
            {(['all', 'must', 'should', 'could'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setMoscowFilter(level)}
                className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  moscowFilter === level
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {level === 'all' ? 'Tất cả' : level.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Add Requirement Form */}
        <form
          onSubmit={handleCreateRequirement}
          className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div className="text-xs font-semibold text-slate-800">
            Thêm yêu cầu mới vào PRD
          </div>
          {reqError && (
            <div
              role="alert"
              className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              {reqError}
            </div>
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="req-id" className="block text-xs font-medium text-slate-700">
                Mã ID *
              </label>
              <input
                id="req-id"
                type="text"
                value={reqId}
                onChange={(e) => setReqId(e.target.value)}
                placeholder="FR-05"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="req-type" className="block text-xs font-medium text-slate-700">
                Phân loại
              </label>
              <select
                id="req-type"
                value={reqType}
                onChange={(e) => setReqType(e.target.value as ReqType)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="FR">Chức năng (FR)</option>
                <option value="NFR">Phi chức năng (NFR)</option>
              </select>
            </div>
            <div>
              <label htmlFor="req-moscow" className="block text-xs font-medium text-slate-700">
                Mức MoSCoW
              </label>
              <select
                id="req-moscow"
                value={reqMoscow}
                onChange={(e) => setReqMoscow(e.target.value as MoSCoW)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="must">Must (Bắt buộc MVP)</option>
                <option value="should">Should (Nên có)</option>
                <option value="could">Could (Có thể thêm)</option>
                <option value="wont">Won't (Ngoài phạm vi)</option>
              </select>
            </div>
            <div>
              <label htmlFor="req-title" className="block text-xs font-medium text-slate-700">
                Tên yêu cầu *
              </label>
              <input
                id="req-title"
                type="text"
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                placeholder="Xuất báo cáo PDF tiếng Việt"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="req-ac" className="block text-xs font-medium text-slate-700">
                Tiêu chí nghiệm thu (Acceptance Criteria) *
              </label>
              <input
                id="req-ac"
                type="text"
                value={reqAc}
                onChange={(e) => setReqAc(e.target.value)}
                placeholder="File PDF hiển thị đúng font tiếng Việt và tổng cộng chính xác."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm yêu cầu</span>
            </button>
          </div>
        </form>

        {/* Requirements Table */}
        {filteredReqs.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Chưa có yêu cầu nào khớp bộ lọc. Hãy thêm yêu cầu đầu tiên phía trên để khóa phạm vi MVP.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 pr-4">Mã ID</th>
                  <th className="py-2.5 pr-4">Mô tả yêu cầu</th>
                  <th className="py-2.5 pr-4">Ưu tiên</th>
                  <th className="py-2.5 pr-4">Kiểm thử liên kết</th>
                  <th className="py-2.5 text-right">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReqs.map((req) => {
                  const linkedTests = project.testCases.filter(
                    (tc) => tc.requirementId === req.id
                  );
                  const passedCount = linkedTests.filter(
                    (tc) => tc.status === 'passed'
                  ).length;

                  return (
                    <tr key={req.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                        {req.id}
                        <div className="font-sans text-[11px] font-normal text-slate-500">
                          {req.type}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium text-slate-900">{req.title}</div>
                        <div className="mt-0.5 text-xs text-slate-600">
                          {req.acceptanceCriteria}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {MOSCOW_LABELS[req.moscow]}
                      </td>
                      <td className="py-3 pr-4 text-xs tabular-nums">
                        {linkedTests.length === 0 ? (
                          <span className="text-amber-700">Chưa có test case</span>
                        ) : (
                          <span className="text-emerald-700 font-medium">
                            {passedCount}/{linkedTests.length} Test đạt
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRequirement(req.id)}
                          aria-label={`Xóa yêu cầu ${req.id}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Gate 5 & 6: Build Task Backlog */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Cổng 5–6: Kế hoạch Task Build nhỏ & Giới hạn phạm vi
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Chia việc thành từng task độc lập, ghi rõ file được sửa, phần không được đụng tới và lệnh kiểm chứng.
          </p>
        </div>

        <form
          onSubmit={handleCreateTask}
          className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div className="text-xs font-semibold text-slate-800">
            Thêm Task theo mẫu SOP
          </div>
          {taskError && (
            <div
              role="alert"
              className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
            >
              {taskError}
            </div>
          )}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="task-id" className="block text-xs font-medium text-slate-700">
                Mã Task *
              </label>
              <input
                id="task-id"
                type="text"
                value={taskId}
                onChange={(e) => setTaskId(e.target.value)}
                placeholder="TASK-04"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="task-title" className="block text-xs font-medium text-slate-700">
                Tên Task *
              </label>
              <input
                id="task-title"
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Tạo bộ xuất CSV UTF-8 có BOM"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="task-module" className="block text-xs font-medium text-slate-700">
                Module chính
              </label>
              <input
                id="task-module"
                type="text"
                value={taskModule}
                onChange={(e) => setTaskModule(e.target.value)}
                placeholder="src/utils/exportCsv.ts"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="task-files" className="block text-xs font-medium text-slate-700">
                Phạm vi file được sửa
              </label>
              <input
                id="task-files"
                type="text"
                value={taskFiles}
                onChange={(e) => setTaskFiles(e.target.value)}
                placeholder="src/utils/exportCsv.ts"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="task-dont" className="block text-xs font-medium text-slate-700">
                Không được thay đổi
              </label>
              <input
                id="task-dont"
                type="text"
                value={taskDoNotTouch}
                onChange={(e) => setTaskDoNotTouch(e.target.value)}
                placeholder="server.ts, schema dữ liệu"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="task-cmd" className="block text-xs font-medium text-slate-700">
                Lệnh test cần chạy
              </label>
              <input
                id="task-cmd"
                type="text"
                value={taskTestCmd}
                onChange={(e) => setTaskTestCmd(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="task-ac" className="block text-xs font-medium text-slate-700">
                Tiêu chí nghiệm thu Task *
              </label>
              <input
                id="task-ac"
                type="text"
                value={taskAc}
                onChange={(e) => setTaskAc(e.target.value)}
                placeholder="Xuất file CSV mở trên Excel không lỗi font tiếng Việt."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm Task</span>
            </button>
          </div>
        </form>

        {project.tasks.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Chưa có Task nào trong kế hoạch Build. Hãy chia nhỏ từng task theo Gate 5 để AI thực thi chính xác.
          </div>
        ) : (
          <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200">
            {project.tasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">
                      {task.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{task.moduleName}</span>
                    <span aria-hidden="true">·</span>
                    <span>Checkpoint: {task.checkpointTag}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {task.title}
                  </div>
                  <div className="text-xs text-slate-600">
                    <strong>Nghiệm thu:</strong> {task.acceptanceCriteria}
                  </div>
                  <div className="text-xs text-slate-500">
                    <strong>Phạm vi:</strong> {task.targetFiles} ·{' '}
                    <strong>Cấm sửa:</strong> {task.doNotTouch} ·{' '}
                    <strong>Test:</strong> <code className="text-slate-700">{task.testCommand}</code>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Trạng thái ${task.id}`}
                    value={task.status}
                    onChange={(e) =>
                      onUpdateTaskStatus(
                        task.id,
                        e.target.value as BuildTaskItem['status']
                      )
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                  >
                    {Object.entries(TASK_STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  {task.status === 'done' && (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Xóa task ${task.id}`}
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
