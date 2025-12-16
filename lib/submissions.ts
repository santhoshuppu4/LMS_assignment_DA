export type SubmissionRecord = {
  id: string;
  assignmentId: string;
  classId: string;
  studentName: string;
  textResponse: string;
  submittedAt: number;

  // grading
  grade?: number; // points earned
  teacherFeedback?: string;
  aiFeedback?: string;
  gradedAt?: number;
};

const KEY = "lms_submissions_v1";

function readAll(): SubmissionRecord[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as SubmissionRecord[];
  } catch {
    return [];
  }
}

function writeAll(items: SubmissionRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function submitWork(input: Omit<SubmissionRecord, "id" | "submittedAt" | "gradedAt">) {
  const all = readAll();
  const s: SubmissionRecord = {
    ...input,
    id: crypto.randomUUID(),
    submittedAt: Date.now(),
  };

  // resubmit replaces previous (keep grading off on resubmit by default)
  const filtered = all.filter(
    (x) => !(x.assignmentId === input.assignmentId && x.studentName === input.studentName)
  );

  filtered.unshift(s);
  writeAll(filtered);
  return s;
}

export function getSubmissionForStudent(assignmentId: string, studentName: string) {
  return readAll().find((x) => x.assignmentId === assignmentId && x.studentName === studentName) ?? null;
}

export function getSubmissionsForAssignment(assignmentId: string) {
  return readAll().filter((x) => x.assignmentId === assignmentId);
}

export function upsertGrade(opts: {
  submissionId: string;
  grade?: number;
  teacherFeedback?: string;
  aiFeedback?: string;
}) {
  const all = readAll();
  const idx = all.findIndex((s) => s.id === opts.submissionId);
  if (idx === -1) return null;

  all[idx] = {
    ...all[idx],
    grade: typeof opts.grade === "number" ? opts.grade : all[idx].grade,
    teacherFeedback: opts.teacherFeedback ?? all[idx].teacherFeedback,
    aiFeedback: opts.aiFeedback ?? all[idx].aiFeedback,
    gradedAt: Date.now(),
  };

  writeAll(all);
  return all[idx];
}