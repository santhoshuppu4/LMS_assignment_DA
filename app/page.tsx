"use client";

import { useEffect } from "react";
import { getSession } from "../lib/auth";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const s = getSession();
    if (!s) router.replace("/login");
    else router.replace(s.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard");
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-sm text-gray-600">Redirecting…</div>
    </main>
  );
}
