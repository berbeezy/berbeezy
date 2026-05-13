"use client";

import { useEffect, useState, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { StatusBadge, PriorityBadge } from "@/components/StatusBadge";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; email: string };
}

interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { id: string; name: string; email: string };
  assignedTo?: { id: string; name: string; email: string } | null;
  comments: Comment[];
}

const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export default function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const router = useRouter();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editStatus, setEditStatus] = useState("");

  useEffect(() => {
    fetch(`/api/tickets/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setTicket(data);
        setEditStatus(data.status);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);

    const res = await fetch(`/api/tickets/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: comment }),
    });

    if (res.ok) {
      const newComment = await res.json();
      setTicket((t) => t ? { ...t, comments: [...t.comments, newComment] } : t);
      setComment("");
    }
    setSubmitting(false);
  }

  async function updateStatus() {
    const res = await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: editStatus }),
    });

    if (res.ok) {
      const updated = await res.json();
      setTicket((t) => t ? { ...t, status: updated.status } : t);
      setEditing(false);
    }
  }

  async function deleteTicket() {
    if (!confirm("Delete this ticket? This cannot be undone.")) return;
    await fetch(`/api/tickets/${id}`, { method: "DELETE" });
    router.push("/tickets");
  }

  if (loading) return <div className="text-center py-12 text-gray-400">Loading…</div>;
  if (!ticket) return <div className="text-center py-12 text-gray-400">Ticket not found.</div>;

  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <Link href="/tickets" className="text-sm text-gray-500 hover:text-gray-700">← Back to tickets</Link>
      </div>

      {/* Ticket header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-xl font-bold text-gray-900 leading-tight">{ticket.title}</h1>
          <div className="flex gap-2 shrink-0">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>

        <p className="text-sm text-gray-700 whitespace-pre-wrap mb-5">{ticket.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-gray-500 border-t border-gray-100 pt-4">
          <div><span className="font-medium text-gray-700">Category</span><br />{ticket.category}</div>
          <div><span className="font-medium text-gray-700">Submitted by</span><br />{ticket.createdBy.name}</div>
          <div><span className="font-medium text-gray-700">Assigned to</span><br />{ticket.assignedTo?.name ?? "—"}</div>
          <div><span className="font-medium text-gray-700">Created</span><br />{new Date(ticket.createdAt).toLocaleDateString()}</div>
        </div>

        {/* Admin controls */}
        {isAdmin && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
            {editing ? (
              <>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                </select>
                <button
                  onClick={updateStatus}
                  className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => { setEditing(false); setEditStatus(ticket.status); }}
                  className="px-3 py-1 border border-gray-300 text-gray-600 text-xs font-medium rounded hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="px-3 py-1 border border-gray-300 text-gray-600 text-xs font-medium rounded hover:bg-gray-50 transition-colors"
              >
                Change status
              </button>
            )}
            <button
              onClick={deleteTicket}
              className="ml-auto px-3 py-1 border border-red-200 text-red-600 text-xs font-medium rounded hover:bg-red-50 transition-colors"
            >
              Delete ticket
            </button>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">
          Activity ({ticket.comments.length})
        </h2>

        {ticket.comments.length === 0 && (
          <p className="text-sm text-gray-400 mb-4">No comments yet.</p>
        )}

        <div className="space-y-4 mb-6">
          {ticket.comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold shrink-0">
                {c.author.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">{c.author.name}</span>
                  <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{c.content}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submitComment}>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            placeholder="Add a comment…"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"
          />
          <button
            type="submit"
            disabled={submitting || !comment.trim()}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Posting…" : "Post comment"}
          </button>
        </form>
      </div>
    </div>
  );
}
