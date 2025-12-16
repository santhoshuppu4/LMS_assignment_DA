export type AssignmentRecord = {
  id: string;
  classId: string;
  title: string;
  instructions: string;
  dueAt?: string;
  points: number;
  createdAt: number;
};

const KEY = "lms_assignments_v1";

function readAll(): AssignmentRecord[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as AssignmentRecord[];
  } catch {
    return [];
  }
}

function writeAll(items: AssignmentRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function createAssignment(input: Omit<AssignmentRecord, "id" | "createdAt">) {
  const all = readAll();
  const a: AssignmentRecord = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };
  all.unshift(a);
  writeAll(all);
  return a;
}

export function getAssignmentsForClass(classId: string) {
  return readAll().filter((a) => a.classId === classId);
}

export function getAssignmentById(id: string) {
  return readAll().find((a) => a.id === id) ?? null;
}