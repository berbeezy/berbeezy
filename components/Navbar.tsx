"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href ? "text-blue-600 font-semibold" : "text-gray-600 hover:text-gray-900";

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href="/tickets" className="text-xl font-bold text-blue-600">
              IT Helpdesk
            </Link>
            <div className="hidden sm:flex items-center gap-6 text-sm">
              <Link href="/tickets" className={isActive("/tickets")}>All Tickets</Link>
              <Link href="/tickets/new" className={isActive("/tickets/new")}>New Ticket</Link>
              {session?.user?.role === "ADMIN" && (
                <Link href="/admin" className={isActive("/admin")}>Admin Panel</Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            {session ? (
              <>
                <span className="text-gray-500 hidden sm:block">
                  {session.user?.name}
                  {session.user?.role === "ADMIN" && (
                    <span className="ml-1 text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">Admin</span>
                  )}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="text-gray-600 hover:text-red-600 transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link href="/login" className="text-blue-600 hover:text-blue-700">Sign in</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
