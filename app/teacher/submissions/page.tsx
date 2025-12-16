"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession } from "../../../lib/auth";
import { getSubmissionsForAssignment } from "../../../lib/submissions";
import { useRouter, useSearchParams } from "next/navigation";

export default function TeacherSubmissionsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const assignmentId = params.get("assignmentId");

  const [rows, setRows] = useState<
    { studentName: string; textResponse: string; submittedAt: number }[]
  >([]);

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
    if (!assignmentId) {
      router.replace("/teacher/dashboard");
      return;
    }

    const subs = getSubmissionsForAssignment(assignmentId);
    setRows(subs);
  }, [router, assignmentId]);

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => b.submittedAt - a.submittedAt);
  }, [rows]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 text-white">
        <button className="text-sm underline" onClick={() => router.back()}>
          ← Back
        </button>

        <h1 className="mt-3 text-2xl font-bold">Submissions</h1>
        <p className="mt-2 text-gray-300">
          Assignment ID: <span className="font-mono text-sm">{assignmentId}</span>
        </p>

        <div className="mt-8 rounded-xl border border-white/10 bg-white p-6 shadow-sm text-gray-900">
          {sorted.length === 0 ? (
            <p className="text-sm text-gray-600">No submissions yet.</p>
          ) : (
            <div className="space-y-4">
              {sorted.map((s, idx) => (
                <div key={idx} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{s.studentName}</div>
                    <div className="text-xs text-gray-500">
                      {new Date(s.submittedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="mt-3 whitespace-pre-wrap text-sm text-gray-800">
                    {s.textResponse || "(empty submission)"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}