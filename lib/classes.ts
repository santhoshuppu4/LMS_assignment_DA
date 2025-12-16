export type ClassRecord = {
  id: string;
  name: string;
  subject?: string;
  gradeLevel?: string;
  classCode: string;
  teacherName: string;
  createdAt: number;
};

export type EnrollmentRecord = {
  classId: string;
  studentName: string;
  joinedAt: number;
};

const CLASSES_KEY = "lms_classes_v1";
const ENROLL_KEY = "lms_enrollments_v1";

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function listClasses(): ClassRecord[] {
  return read<ClassRecord[]>(CLASSES_KEY, []);
}

export function listEnrollments(): EnrollmentRecord[] {
  return read<EnrollmentRecord[]>(ENROLL_KEY, []);
}

export function createClass(input: {
  name: string;
  subject?: string;
  gradeLevel?: string;
  teacherName: string;
}): ClassRecord {
  const classes = listClasses();
  const newClass: ClassRecord = {
    id: crypto.randomUUID(),
    name: input.name,
    subject: input.subject,
    gradeLevel: input.gradeLevel,
    classCode: generateCode(),
    teacherName: input.teacherName,
    createdAt: Date.now(),
  };
  classes.unshift(newClass);
  write(CLASSES_KEY, classes);
  return newClass;
}

export function joinClassByCode(input: { classCode: string; studentName: string }) {
  const code = input.classCode.trim().toUpperCase();
  const classes = listClasses();
  const target = classes.find((c) => c.classCode === code);
  if (!target) throw new Error("Class code not found.");

  const enrollments = listEnrollments();
  const already = enrollments.some(
    (e) => e.classId === target.id && e.studentName === input.studentName
  );
  if (already) return target;

  enrollments.push({
    classId: target.id,
    studentName: input.studentName,
    joinedAt: Date.now(),
  });
  write(ENROLL_KEY, enrollments);
  return target;
}

export function getTeacherClasses(teacherName: string): ClassRecord[] {
  return listClasses().filter((c) => c.teacherName === teacherName);
}

export function getStudentClasses(studentName: string): ClassRecord[] {
  const enrollments = listEnrollments().filter((e) => e.studentName === studentName);
  const byId = new Map(listClasses().map((c) => [c.id, c]));
  return enrollments.map((e) => byId.get(e.classId)).filter(Boolean) as ClassRecord[];
}

function generateCode(): string {
  // e.g., ABCD12
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no confusing I/O
  const nums = "23456789";
  let out = "";
  for (let i = 0; i < 4; i++) out += letters[Math.floor(Math.random() * letters.length)];
  for (let i = 0; i < 2; i++) out += nums[Math.floor(Math.random() * nums.length)];
  return out;
}