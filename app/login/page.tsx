"use client";

import { useState } from "react";
import { saveSession, Role } from "../../lib/auth";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [role, setRole] = useState<Role>("student");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;

    saveSession({ name: clean, role });
    router.push(role === "teacher" ? "/teacher/dashboard" : "/student/dashboard");
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-2xl font-semibold">Login</h1>
        <p className="mt-2 text-gray-600">Prototype login for demo purposes (role-based).</p>

        <form onSubmit={onSubmit} className="mt-8 max-w-md rounded-xl border bg-white p-6 shadow-sm">
          <label className="block text-sm font-medium">Name</label>
          <input
            className="mt-2 w-full rounded-md border px-3 py-2 outline-none focus:ring"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Ms. Ruiz or Akshithi"
          />

          <label className="mt-5 block text-sm font-medium">Role</label>
          <select
            className="mt-2 w-full rounded-md border px-3 py-2 outline-none focus:ring"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>

          <button type="submit" className="mt-6 w-full rounded-md bg-black px-4 py-2 text-white hover:opacity-90">
            Continue
          </button>
        </form>
      </main>
    </>
  );
}