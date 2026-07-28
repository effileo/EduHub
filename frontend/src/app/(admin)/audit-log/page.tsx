"use client";

import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import StatusBadge from "@/components/ui/StatusBadge";
import Tabs from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

export default function AuditLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      ...(actionFilter && { action: actionFilter }),
    });
    try {
      const res = await fetch(`/api/admin/audit-log?${params}`);
      const data = res.ok ? await res.json() : { logs: [], pages: 1 };
      setLogs(Array.isArray(data.logs) ? data.logs : []);
      setTotalPages(data.pages || 1);
    } catch (err) {
      console.error(err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter]);

  const filterTabs = [
    { id: "", label: "All Events" },
    { id: "UPDATE_ROLE", label: "Role Changes" },
    { id: "BULK_ENROLL", label: "Bulk Enroll" },
    { id: "CREATE_DEPARTMENT", label: "Departments" },
  ];

  const getActionBadge = (action: string) => {
    if (action.includes("CREATE")) return { status: "success" as const, label: action };
    if (action.includes("UPDATE")) return { status: "brand" as const, label: action };
    if (action.includes("DELETE")) return { status: "danger" as const, label: action };
    return { status: "neutral" as const, label: action };
  };

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        overline="SECURITY"
        title="Audit Logs"
        description="Immutable system-wide ledger of administrative actions, permission mutations, and account events."
      />

      <div className="pt-2 border-t border-[#E7E5E4]">
        <Tabs
          tabs={filterTabs}
          activeTab={actionFilter}
          onChange={(tab) => {
            setActionFilter(tab);
            setPage(1);
          }}
          variant="underline"
        />
      </div>

      <div className="bg-white rounded-[12px] border border-[#E7E5E4] shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="bg-[#FAFAF9] border-b border-[#E7E5E4] text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Initiator</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4]">
              {loading ? (
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="h-16 px-4" />
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#78716C]">
                    No audit records matching this filter.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const badge = getActionBadge(log.action);
                  const isExpanded = expandedLog === log.id;

                  return (
                    <tr key={log.id} className="hover:bg-[#FAFAF9] transition-colors">
                      <td className="py-3 px-4 text-[#78716C] tabular-nums whitespace-nowrap">
                        {log.createdAt ? format(new Date(log.createdAt), "MMM d, HH:mm:ss") : ""}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusBadge status={badge.status} label={badge.label} />
                      </td>

                      <td className="py-3 px-4 text-[#1C1917] font-medium">
                        {log.user?.name || log.userId || "System"}
                      </td>

                      <td className="py-3 px-4 text-[#57534E] max-w-md truncate">
                        {log.details ? (
                          typeof log.details === "string" ? (
                            log.details
                          ) : (
                            JSON.stringify(log.details)
                          )
                        ) : (
                          "Standard execution"
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                          className="p-1 text-[#78716C] hover:text-[#1C1917] rounded-[4px] cursor-pointer"
                          title="View raw event details"
                        >
                          <ChevronDown
                            size={16}
                            strokeWidth={1.5}
                            className={cn(
                              "transition-transform duration-200",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* EXPANDED DETAILS MODAL / DRAWER IF OPEN */}
        {expandedLog && (
          <div className="p-4 bg-[#FAFAF9] border-t border-[#E7E5E4] text-[12px] font-mono text-[#1C1917] overflow-x-auto">
            <p className="text-[11px] font-sans font-semibold text-[#78716C] mb-1">
              Event Payload (ID: {expandedLog}):
            </p>
            <pre className="p-3 bg-white rounded-[6px] border border-[#E7E5E4] overflow-x-auto text-[11px]">
              {JSON.stringify(
                logs.find((l) => l.id === expandedLog)?.details || {},
                null,
                2
              )}
            </pre>
          </div>
        )}

        {/* PAGINATION BAR */}
        <div className="p-3 bg-[#FAFAF9] border-t border-[#E7E5E4] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px]">
          <span className="text-[#78716C] tabular-nums">
            Page {page} of {totalPages}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 bg-white border border-[#E7E5E4] rounded-[6px] text-[#57534E] hover:text-[#1C1917] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>

            {[...Array(Math.min(5, totalPages))].map((_, idx) => {
              const pNum = idx + 1;
              return (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={cn(
                    "w-7 h-7 rounded-[6px] text-[12px] font-medium transition-colors tabular-nums cursor-pointer",
                    page === pNum
                      ? "bg-[#0F766E] text-white"
                      : "bg-white border border-[#E7E5E4] text-[#57534E] hover:bg-[#F5F5F4]"
                  )}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 bg-white border border-[#E7E5E4] rounded-[6px] text-[#57534E] hover:text-[#1C1917] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
