"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearSession, getSession, SessionUser } from "../lib/auth";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const router = useRouter();

  useEffect(() => {
    setUser(getSession());
  }, []);

  function logout() {
    clearSession();
    setUser(null);
    router.push("/login");
  }

  return (
    <div className="w-full border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-semibold">
          K–12 LMS Prototype
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {user?.role === "teacher" && (
            <Link href="/teacher/dashboard" className="hover:underline">
              Teacher Dashboard
            </Link>
          )}

          {user?.role === "student" && (
            <Link href="/student/dashboard" className="hover:underline">
              Student Dashboard
            </Link>
          )}

          {user ? (
            <button
              onClick={logout}
              className="rounded-md border px-3 py-1 hover:bg-gray-50"
            >
              Logout ({user.name})
            </button>
          ) : (
            <Link href="/login" className="hover:underline">
              Login
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}