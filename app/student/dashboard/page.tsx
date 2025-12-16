"use client";

import { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession, SessionUser } from "../../../lib/auth";
import { getStudentClasses, ClassRecord } from "../../../lib/classes";
import { useRouter } from "next/navigation";

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [classes, setClasses] = useState<ClassRecord[]>([]);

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
    setUser(s);
    setClasses(getStudentClasses(s.name));
  }, [router]);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-bold">Student Dashboard</h1>
        <p className="mt-2 text-gray-300">
          Welcome{user ? `, ${user.name}` : ""}.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {/* Join card */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="font-bold">Join a Class</h2>
            <p className="mt-2 text-sm text-gray-300">
              Enter a class code your teacher shares.
            </p>
            <button
              className="mt-4 rounded-md border px-3 py-2 text-sm hover:bg-gray-50"
              onClick={() => router.push("/student/join")}
            >
              Enter Class Code
            </button>
          </div>

          {/* Upcoming placeholder */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="font-bold">Upcoming</h2>
            <p className="mt-2 text-sm text-gray-300">
              Coming next: assignments + due dates.
            </p>
          </div>

          {/* My classes (full width) */}
          <div className="rounded-xl border bg-white p-6 shadow-sm sm:col-span-2">
            <h2 className="font-bold">My Classes</h2>
            {classes.length === 0 ? (
              <p className="mt-2 text-sm text-gray-300">
                You’re not enrolled in any classes yet.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {classes.map((c) => (
                  <button
                    key={c.id}
                    className="rounded-lg border p-3 text-left hover:bg-gray-50"
                    onClick={() => router.push(`/student/class?classId=${c.id}`)}
                  >
                    <div className="font-medium">{c.name}</div>
                    <div className="mt-1 text-sm text-gray-300">
                      Teacher: {c.teacherName}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
