"use client";

import { useEffect, useState } from "react";
import Navbar from "../../../components/Navbar";
import { getSession } from "../../../lib/auth";
import { joinClassByCode } from "../../../lib/classes";
import { useRouter } from "next/navigation";

export default function JoinClassPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) router.replace("/login");
    else if (s.role !== "student") router.replace("/teacher/dashboard");
  }, [router]);

  function onJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const s = getSession();
    if (!s) return;

    try {
      const c = joinClassByCode({ classCode: code, studentName: s.name });
      setSuccess(`Joined "${c.name}" successfully!`);
      setTimeout(() => router.push("/student/dashboard"), 700);
    } catch (err: any) {
      setError(err?.message ?? "Could not join class.");
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Join a Class</h1>
        <p className="mt-2 text-gray-600">Enter the class code your teacher shared.</p>

        <form
          onSubmit={onJoin}
          className="mt-8 max-w-md rounded-xl border bg-white p-6 shadow-sm"
        >
          <label className="block text-sm font-medium">Class code</label>
          <input
            className="mt-2 w-full rounded-md border px-3 py-2 outline-none focus:ring uppercase tracking-widest"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ABCD12"
          />

          {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
          {success && <div className="mt-3 text-sm text-green-700">{success}</div>}

          <button
            type="submit"
            className="mt-6 w-full rounded-md bg-black px-4 py-2 text-white hover:opacity-90"
          >
            Join
          </button>
        </form>
      </main>
    </>
  );
}