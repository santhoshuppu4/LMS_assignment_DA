"use client";

import { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession } from "../../../lib/auth";
import { getTeacherClasses, ClassRecord } from "../../../lib/classes";
import { getAssignmentsForClass, AssignmentRecord } from "../../../lib/assignments";
import { useRouter, useSearchParams } from "next/navigation";

export default function TeacherClassPage() {
  const router = useRouter();
  const params = useSearchParams();
  const classId = params.get("classId");

  const [klass, setKlass] = useState<ClassRecord | null>(null);
  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    if (s.role !== "teacher") {
      router.replace("/student/dashboard");
      return;
    }
    if (!classId) {
      router.replace("/teacher/dashboard");
      return;
    }

    const mine = getTeacherClasses(s.name);
    const found = mine.find((c) => c.id === classId) ?? null;
    if (!found) {
      router.replace("/teacher/dashboard");
      return;
    }

    setKlass(found);
    setAssignments(getAssignmentsForClass(classId));
  }, [router, classId]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 text-white">
        <button
          className="text-sm underline"
          onClick={() => router.push("/teacher/dashboard")}
        >
          ← Back
        </button>

        <h1 className="mt-3 text-2xl font-bold">
          {klass ? klass.name : "Class"}
        </h1>

        {klass && (
          <p className="mt-2 text-gray-300">
            Code:{" "}
            <span className="font-semibold tracking-widest">
              {klass.classCode}
            </span>
          </p>
        )}

        <div className="mt-8 rounded-xl border border-white/10 bg-white p-6 shadow-sm text-gray-900">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Assignments</h2>
            {klass && (
              <button
                className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
                onClick={() =>
                  router.push(`/teacher/assignments/new?classId=${klass.id}`)
                }
              >
                + Add assignment
              </button>
            )}
          </div>

          {assignments.length === 0 ? (
            <p className="mt-2 text-sm text-gray-600">No assignments yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {assignments.map((a) => (
                <div key={a.id} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="mt-1 text-sm text-gray-600">
                        {a.dueAt ? `Due: ${a.dueAt}` : "No due date"} •{" "}
                        {a.points} pts
                      </div>
                    </div>

                    <button
                      className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
                      onClick={() =>
                        router.push(`/teacher/submissions?assignmentId=${a.id}`)
                      }
                    >
                      View submissions
                    </button>
                  </div>

                  {a.instructions && (
                    <p className="mt-3 text-sm text-gray-700">{a.instructions}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}