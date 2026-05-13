"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import TicketCard from "@/components/TicketCard";

interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  createdAt: string;
  createdBy: { name: string; email: string };
  assignedTo?: { name: string; email: string } | null;
  _count: { comments: number };
}

const STATUSES = ["", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const PRIORITIES = ["", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    if (search) params.set("search", search);

    const res = await fetch(`/api/tickets?${params}`);
    if (res.ok) setTickets(await res.json());
    setLoading(false);
  }, [status, priority, search]);

  useEffect(() => {
    const t = setTimeout(fetchTickets, 300);
    return () => clearTimeout(t);
  }, [fetchTickets]);

  const counts = tickets.reduce(
    (acc, t) => { acc[t.status] = (acc[t.status] ?? 0) + 1; return acc; },
    {} as Record<string, number>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tickets</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tickets.length} ticket{tickets.length !== 1 ? "s" : ""}</p>
        </div>
        <Link
          href="/tickets/new"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + New Ticket
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Open", key: "OPEN", color: "text-blue-600 bg-blue-50" },
          { label: "In Progress", key: "IN_PROGRESS", color: "text-yellow-600 bg-yellow-50" },
          { label: "Resolved", key: "RESOLVED", color: "text-green-600 bg-green-50" },
          { label: "Closed", key: "CLOSED", color: "text-gray-600 bg-gray-100" },
        ].map(({ label, key, color }) => (
          <button
            key={key}
            onClick={() => setStatus(status === key ? "" : key)}
            className={`p-3 rounded-lg border text-center transition-all ${status === key ? "ring-2 ring-blue-400 border-blue-300" : "border-gray-200 bg-white"}`}
          >
            <div className={`text-2xl font-bold ${color.split(" ")[0]}`}>{counts[key] ?? 0}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tickets…"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s ? s.replace("_", " ") : "All statuses"}</option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p || "All priorities"}</option>
          ))}
        </select>
      </div>

      {/* Ticket list */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading…</div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg font-medium">No tickets found</p>
          <p className="text-sm mt-1">Try adjusting your filters or create a new ticket.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => <TicketCard key={t.id} ticket={t} />)}
        </div>
      )}
    </div>
  );
}
