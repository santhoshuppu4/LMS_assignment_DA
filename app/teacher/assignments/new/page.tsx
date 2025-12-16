"use client";

import { useState, useEffect } from "react";
import Navbar from "../../../../components/Navbar";
import { getSession } from "../../../../lib/auth";
import { createAssignment } from "../../../../lib/assignments";
import { useRouter, useSearchParams } from "next/navigation";

export default function NewAssignmentPage() {
  const router = useRouter();
  const params = useSearchParams();
  const classId = params.get("classId");

  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [points, setPoints] = useState(100);

  useEffect(() => {
    const s = getSession();
    if (!s || s.role !== "teacher" || !classId) {
      router.replace("/teacher/dashboard");
    }
  }, [router, classId]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!classId) return;

    createAssignment({
      classId,
      title,
      instructions,
      dueAt: dueAt || undefined,
      points,
    });

    router.push("/teacher/dashboard");
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Create Assignment</h1>

        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-xl border bg-white p-6 shadow-sm"
        >
          <label className="block text-sm font-medium">Title</label>
          <input
            className="mt-2 w-full border rounded-md px-3 py-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <label className="mt-4 block text-sm font-medium">Instructions</label>
          <textarea
            className="mt-2 w-full border rounded-md px-3 py-2"
            rows={4}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">Due date</label>
              <input
                type="date"
                className="mt-2 w-full border rounded-md px-3 py-2"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Points</label>
              <input
                type="number"
                className="mt-2 w-full border rounded-md px-3 py-2"
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
              />
            </div>
          </div>

          <button className="mt-6 w-full bg-black text-white py-2 rounded-md">
            Create Assignment
          </button>
        </form>
      </main>
    </>
  );
}