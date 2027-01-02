"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Users, FolderKanban, CalendarClock, ArrowUpRight } from "lucide-react";
import { ClientStatus, ClientStatusBadge } from "./ClientStatusBadge";
import { ClientActionsMenu } from "./ActionsMenu";


export interface AdminClient {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  role?: "user" | "admin";
  image?: string;
  status?: string;
  disabled?: boolean;
  invited?: boolean;
  projectCount?: number;
  lastActivity?: string | null;
  createdAt?: string;
  lastLogin?: string | null;
}

interface ClientsTableProps {
  clients: AdminClient[];
  loading: boolean;
  onEdit: (client: AdminClient) => void;
  onToggleStatus: (client: AdminClient) => void;
}

function getStatus(client: AdminClient): ClientStatus {
  if (client.disabled || client.status?.toLowerCase() === "disabled") {
    return "Disabled";
  }

  if (client.invited || client.status?.toLowerCase() === "invited") {
    return "Invited";
  }

  return "Active";
}

function initials(client: AdminClient) {
  return (
    `${client.fname?.[0] ?? ""}${client.lname?.[0] ?? ""}`
      .toUpperCase() || "C"
  );
}

function formatActivity(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function TableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, row) => (
        <tr
          key={row}
          className="border-b border-[#F0EEE9] last:border-0"
        >
          {Array.from({ length: 6 }).map((__, column) => (
            <td key={column} className="px-5 py-5">
              {column === 0 ? (
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 animate-pulse rounded-xl bg-[#F4F2EE]" />
                  <div className="space-y-2">
                    <div className="h-3 w-28 animate-pulse rounded bg-[#F0EEE9]" />
                    <div className="h-2.5 w-16 animate-pulse rounded bg-[#F4F2EE]" />
                  </div>
                </div>
              ) : (
                <div className="h-3 w-20 animate-pulse rounded bg-[#F0EEE9]" />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export const ClientsTable = ({
  clients,
  loading,
  onEdit,
  onToggleStatus,
}: ClientsTableProps) => {
  const [imageErrors, setImageErrors] = useState<string[]>([]);

  return (
    <div className="overflow-visible rounded-2xl border border-[#E9E6E0] bg-white shadow-[0_4px_20px_rgba(15,23,42,0.025)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E6E0] px-4 py-4 sm:px-5">
        <div>
          <h3 className="text-sm font-semibold tracking-[-0.02em] text-[#0F172A]">
            Client directory
          </h3>
          <p className="mt-1 text-[11px] text-[#98A2B3]">
            Manage client accounts and workspace access.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#E9E6E0] bg-[#FAFAF9] px-3 py-2">
          <Users size={14} className="text-[#5FB3A2]" />
          <span className="text-[10px] font-semibold tabular-nums text-[#475467]">
            {loading ? "Loading..." : `${clients.length} records`}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E9E6E0] bg-[#FAFAF9]">
              {[
                "Client",
                "Email address",
                "Projects",
                "Account status",
                "Last activity",
                "",
              ].map((label, index) => (
                <th
                  key={label || index}
                  scope="col"
                  className="whitespace-nowrap px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#98A2B3]"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading && <TableSkeleton />}

            {!loading && clients.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E9E6E0] bg-[#FAFAF9] text-[#98A2B3]">
                    <Users size={21} strokeWidth={1.6} />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-[#0F172A]">
                    No clients found
                  </p>

                  <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#98A2B3]">
                    No client accounts match your current search or filter.
                    Try adjusting your search criteria.
                  </p>
                </td>
              </tr>
            )}

            {!loading &&
              clients.map((client) => {
                const status = getStatus(client);
                const name =
                  `${client.fname} ${client.lname}`.trim();
                const showImage = Boolean(
                  client.image &&
                    !imageErrors.includes(client._id)
                );

                return (
                  <tr
                    key={client._id}
                    className="group border-b border-[#F0EEE9] transition-colors last:border-0 hover:bg-[#FAFAF9]"
                  >
                    {/* Client */}
                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/clients/${client._id}`}
                        className="group/client flex min-w-[190px] items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2]"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E9E6E0] bg-[#EAF4F1]">
                          {showImage ? (
                            <Image
                              src={client.image!}
                              alt={name}
                              width={80}
                              height={80}
                              unoptimized
                              onError={() =>
                                setImageErrors((current) =>
                                  current.includes(client._id)
                                    ? current
                                    : [...current, client._id]
                                )
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold tracking-tight text-[#397B62]">
                              {initials(client)}
                            </span>
                          )}
                        </span>

                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5">
                            <span className="max-w-[160px] truncate text-xs font-semibold text-[#0F172A] transition-colors group-hover/client:text-[#397B62]">
                              {name || "Unnamed client"}
                            </span>
                            <ArrowUpRight
                              size={12}
                              className="shrink-0 text-[#98A2B3] opacity-0 transition-all group-hover/client:-translate-y-0.5 group-hover/client:translate-x-0.5 group-hover/client:opacity-100"
                            />
                          </span>

                          <span className="mt-1 block text-[10px] text-[#98A2B3]">
                            Client account
                          </span>
                        </span>
                      </Link>
                    </td>

                    {/* Email */}
                    <td className="px-5 py-4">
                      <span className="block max-w-[210px] truncate text-xs text-[#667085]">
                        {client.email || "—"}
                      </span>
                    </td>

                    {/* Projects */}
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F4F2EE] text-[#667085]">
                          <FolderKanban size={13} />
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#0F172A]">
                          {client.projectCount ?? 0}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <ClientStatusBadge status={status} />
                    </td>

                    {/* Activity */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <CalendarClock
                          size={13}
                          className="shrink-0 text-[#98A2B3]"
                        />
                        <span className="text-[11px] text-[#667085]">
                          {formatActivity(
                            client.lastActivity ?? client.lastLogin
                          )}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3">
                      <ClientActionsMenu
                        clientId={client._id}
                        email={client.email}
                        onEdit={() => onEdit(client)}
                        onToggleStatus={() => onToggleStatus(client)}
                      />
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {!loading && clients.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E6E0] bg-[#FAFAF9] px-5 py-3">
          <p className="text-[10px] text-[#98A2B3]">
            Showing{" "}
            <span className="font-semibold text-[#475467]">
              {clients.length}
            </span>{" "}
            {clients.length === 1 ? "client" : "clients"} on this page
          </p>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#98A2B3]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
            Client workspace
          </span>
        </div>
      )}
    </div>
  );
};