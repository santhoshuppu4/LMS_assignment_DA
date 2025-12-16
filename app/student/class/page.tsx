"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession, SessionUser } from "../../../lib/auth";
import { getStudentClasses, ClassRecord } from "../../../lib/classes";
import {
  getAssignmentsForClass,
  AssignmentRecord,
} from "../../../lib/assignments";
import {
  getSubmissionForStudent,
  SubmissionRecord,
} from "../../../lib/submissions";
import { useRouter, useSearchParams } from "next/navigation";

export default function StudentClassPage() {
  const router = useRouter();
  const params = useSearchParams();
  const classId = params.get("classId");

  const [user, setUser] = useState<SessionUser | null>(null);
  const [klass, setKlass] = useState<ClassRecord | null>(null);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    if (s.role !== "student") {
      router.replace("/teacher/dashboard");
      return;
    }
    if (!classId) {
      router.replace("/student/dashboard");
      return;
    }

    const mine = getStudentClasses(s.name);
    const found = mine.find((c) => c.id === classId) ?? null;
    if (!found) {
      router.replace("/student/dashboard");
      return;
    }

    setUser(s);
    setKlass(found);
    setAssignments(getAssignmentsForClass(classId));
  }, [router, classId]);

  // Recompute submissions on demand (after submit/grade changes)
  const rows = useMemo(() => {
    if (!user) return [];
    return assignments.map((a) => {
      const submitted = getSubmissionForStudent(a.id, user.name);
      return { a, submitted };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignments, user, refreshKey]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 text-white">
        <button
          className="text-sm underline"
          onClick={() => router.push("/student/dashboard")}
        >
          ← Back
        </button>

        <h1 className="mt-3 text-2xl font-bold">{klass ? klass.name : "Class"}</h1>
        {klass && (
          <p className="mt-2 text-gray-300">
            Teacher: <span className="font-semibold">{klass.teacherName}</span>
          </p>
        )}

        <div className="mt-8 rounded-xl border border-white/10 bg-white p-6 shadow-sm text-gray-900">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Assignments</h2>
            <button
              className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
              onClick={() => setRefreshKey((k) => k + 1)}
              title="Refresh grades/submissions"
            >
              Refresh
            </button>
          </div>

          {rows.length === 0 ? (
            <p className="mt-2 text-sm text-gray-600">No assignments yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {rows.map(({ a, submitted }) => (
                <div key={a.id} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="mt-1 text-sm text-gray-600">
                        {a.dueAt ? `Due: ${a.dueAt}` : "No due date"} • {a.points} pts
                      </div>
                    </div>

                    {/* ✅ replaced badge block */}
                    <div className="text-sm">
                      {submitted ? (
                        <div className="flex flex-col items-end gap-1">
                          <span className="rounded-full border px-3 py-1">
                            Submitted
                          </span>
                          {typeof submitted.grade === "number" && (
                            <span className="rounded-full border px-3 py-1">
                              Graded: {submitted.grade}/{a.points}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="rounded-full border px-3 py-1">
                          Not submitted
                        </span>
                      )}
                    </div>
                  </div>

                  {a.instructions ? (
                    <p className="mt-3 text-sm text-gray-700">{a.instructions}</p>
                  ) : null}

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <button
                      className="rounded-md bg-black px-4 py-2 text-sm text-white"
                      onClick={() =>
                        router.push(
                          `/student/submit?assignmentId=${a.id}&classId=${a.classId}`
                        )
                      }
                    >
                      {submitted ? "Resubmit" : "Submit"}
                    </button>

                    <div className="text-xs text-gray-500">
                      {submitted
                        ? `Last submitted: ${new Date(
                            submitted.submittedAt
                          ).toLocaleString()}`
                        : ""}
                    </div>
                  </div>

                  {/* ✅ feedback blocks added under submit/resubmit */}
                  {submitted?.teacherFeedback ? (
                    <div className="mt-3 rounded-lg border bg-gray-50 p-3 text-sm text-gray-800">
                      <div className="font-semibold">Teacher feedback</div>
                      <div className="mt-1 whitespace-pre-wrap">
                        {submitted.teacherFeedback}
                      </div>
                    </div>
                  ) : null}

                  {submitted?.aiFeedback ? (
                    <div className="mt-3 rounded-lg border bg-gray-50 p-3 text-xs text-gray-800">
                      <div className="font-semibold">AI feedback</div>
                      <pre className="mt-1 whitespace-pre-wrap font-mono">
                        {submitted.aiFeedback}
                      </pre>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}