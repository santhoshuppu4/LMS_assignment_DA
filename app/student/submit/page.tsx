"use client";

import { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession } from "../../../lib/auth";
import { getAssignmentsForClass, AssignmentRecord } from "../../../lib/assignments";
import { getSubmissionForStudent, submitWork } from "../../../lib/submissions";
import { useRouter, useSearchParams } from "next/navigation";

export default function StudentSubmitPage() {
  const router = useRouter();
  const params = useSearchParams();

  const classId = params.get("classId");
  const assignmentId = params.get("assignmentId");

  const [me, setMe] = useState("");
  const [assignment, setAssignment] = useState<AssignmentRecord | null>(null);
  const [textResponse, setTextResponse] = useState("");
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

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
    if (!classId || !assignmentId) {
      router.replace("/student/dashboard");
      return;
    }

    setMe(s.name);

    const list = getAssignmentsForClass(classId);
    const a = list.find((x) => x.id === assignmentId) ?? null;
    setAssignment(a);

    if (a) {
      const existing = getSubmissionForStudent(a.id, s.name);
      if (existing) setTextResponse(existing.textResponse);
    }
  }, [router, classId, assignmentId]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!assignment || !classId) return;

    submitWork({
      assignmentId: assignment.id,
      classId,
      studentName: me,
      textResponse: textResponse.trim(),
    });

    setSavedMsg("Saved!");
    setTimeout(() => {
      router.push(`/student/class?classId=${classId}`);
    }, 600);
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <button
          className="text-sm underline"
          onClick={() =>
            router.push(classId ? `/student/class?classId=${classId}` : "/student/dashboard")
          }
        >
          ← Back
        </button>

        <h1 className="mt-3 text-2xl font-semibold">Submit Assignment</h1>

        {!assignment ? (
          <p className="mt-4 text-sm text-gray-600">Assignment not found.</p>
        ) : (
          <>
            <div className="mt-2 text-gray-600">
              <div className="font-medium">{assignment.title}</div>
              <div className="text-sm">
                {assignment.dueAt ? `Due: ${assignment.dueAt}` : "No due date"} •{" "}
                {assignment.points} pts
              </div>
            </div>

            <form
              onSubmit={onSubmit}
              className="mt-6 max-w-3xl rounded-xl border bg-white p-6 shadow-sm"
            >
              <label className="block text-sm font-medium">Your response</label>
              <textarea
                className="mt-2 w-full rounded-md border px-3 py-2"
                rows={8}
                value={textResponse}
                onChange={(e) => setTextResponse(e.target.value)}
                placeholder="Type your work here..."
              />

              {savedMsg && (
                <div className="mt-3 text-sm text-green-700">{savedMsg}</div>
              )}

              <button className="mt-6 w-full rounded-md bg-black py-2 text-white">
                Submit
              </button>
            </form>
          </>
        )}
      </main>
    </>
  );
}