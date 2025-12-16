"use client";

import { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession, SessionUser } from "../../../lib/auth";
import { getTeacherClasses, ClassRecord } from "../../../lib/classes";
import { useRouter } from "next/navigation";

export default function TeacherDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [classes, setClasses] = useState<ClassRecord[]>([]);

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
    setUser(s);
    setClasses(getTeacherClasses(s.name));
  }, [router]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 text-white">
        <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
        <p className="mt-2 text-gray-300">
          Welcome{user ? `, ${user.name}` : ""}.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {/* Classes */}
          <div className="rounded-xl border border-white/10 bg-white p-6 shadow-sm text-gray-900">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Classes</h2>
              <button
                className="rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
                onClick={() => router.push("/teacher/classes/new")}
              >
                + Create Class
              </button>
            </div>

            {classes.length === 0 ? (
              <p className="mt-2 text-sm text-gray-600">
                You haven’t created any classes yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {classes.map((c) => (
                  <div key={c.id} className="rounded-lg border p-4">
                    <div className="font-medium">{c.name}</div>

                    <div className="mt-1 text-sm text-gray-600">
                      Code:{" "}
                      <span className="font-semibold tracking-widest">
                        {c.classCode}
                      </span>
                    </div>

                    <div className="mt-3 flex gap-3">
                      <button
                        className="text-sm underline"
                        onClick={() =>
                          router.push(
                            `/teacher/assignments/new?classId=${c.id}`
                          )
                        }
                      >
                        + Add assignment
                      </button>

                      <button
                        className="text-sm underline"
                        onClick={() =>
                          router.push(`/teacher/class?classId=${c.id}`)
                        }
                      >
                        View class
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Needs grading */}
          <div className="rounded-xl border border-white/10 bg-white p-6 shadow-sm text-gray-900">
            <h2 className="font-semibold">Needs Grading</h2>
            <p className="mt-2 text-sm text-gray-600">
              Coming next: submissions + grading + AI feedback.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}