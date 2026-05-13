import Link from "next/link";
import { StatusBadge, PriorityBadge } from "./StatusBadge";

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
  _count?: { comments: number };
}

export default function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link href={`/tickets/${ticket.id}`} className="block group">
      <div className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate group-hover:text-blue-600">
              {ticket.title}
            </h3>
            <p className="mt-1 text-xs text-gray-500 line-clamp-2">{ticket.description}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-gray-400">
          <span>{ticket.category}</span>
          <span>By {ticket.createdBy.name}</span>
          {ticket.assignedTo && <span>Assigned: {ticket.assignedTo.name}</span>}
          {ticket._count !== undefined && (
            <span>{ticket._count.comments} comment{ticket._count.comments !== 1 ? "s" : ""}</span>
          )}
          <span className="ml-auto">
            {new Date(ticket.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </Link>
  );
}
