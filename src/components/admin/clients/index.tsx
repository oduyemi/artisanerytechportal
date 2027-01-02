"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Ban,
  CheckCircle2,
  CircleAlert,
  RefreshCw,
  UserCheck,
  UserRoundPlus,
  Users,
  X,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { ClientsToolbar, type ClientFilter } from "./ClientsToolbar";
import { ClientsTable, type AdminClient } from "./ClientsTable";
import { ClientsPagination } from "./Pagination";
import { AddClientDialog } from "./AddClientDialog";

type ClientStatus = Exclude<ClientFilter, "All">;

interface ClientsApiResponse {
  success?: boolean;
  clients?: AdminClient[];
  users?: AdminClient[];
  data?:
    | AdminClient[]
    | {
        clients?: AdminClient[];
        users?: AdminClient[];
      };
  pagination?: {
    total?: number;
  };
  total?: number;
  error?: string;
  message?: string;
}

const PAGE_SIZE = 8;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.055 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: "easeOut" as const },
  },
};

function extractClients(result: ClientsApiResponse): AdminClient[] {
  if (Array.isArray(result.clients)) return result.clients;
  if (Array.isArray(result.users)) return result.users;
  if (Array.isArray(result.data)) return result.data;

  if (result.data && !Array.isArray(result.data)) {
    if (Array.isArray(result.data.clients)) return result.data.clients;
    if (Array.isArray(result.data.users)) return result.data.users;
  }

  return [];
}

function normalizedStatus(client: AdminClient): ClientStatus {
  if (client.disabled || client.status?.toLowerCase() === "disabled") {
    return "Disabled";
  }

  if (client.invited || client.status?.toLowerCase() === "invited") {
    return "Invited";
  }

  return "Active";
}

function OverviewCard({
  label,
  value,
  description,
  icon: Icon,
  tone,
  loading,
}: {
  label: string;
  value: number;
  description: string;
  icon: typeof Users;
  tone: "neutral" | "green" | "amber" | "rose";
  loading: boolean;
}) {
  const tones = {
    neutral: {
      icon: "bg-[#F1F3F6] text-[#344054]",
      accent: "bg-[#98A2B3]",
      value: "text-[#0F172A]",
    },
    green: {
      icon: "bg-[#EAF4F1] text-[#397B62]",
      accent: "bg-[#5FB3A2]",
      value: "text-[#0F172A]",
    },
    amber: {
      icon: "bg-[#F8F2E7] text-[#A77B32]",
      accent: "bg-[#D6B16D]",
      value: "text-[#0F172A]",
    },
    rose: {
      icon: "bg-[#F8EEEE] text-[#B65B58]",
      accent: "bg-[#D18A87]",
      value: "text-[#0F172A]",
    },
  };

  const style = tones[tone];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#D8E5E0] hover:shadow-[0_12px_30px_rgba(15,23,42,0.055)] sm:p-5">
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[2px] ${style.accent} opacity-70 transition-opacity group-hover:opacity-100`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#667085]">{label}</p>

          {loading ? (
            <div className="mt-3 h-9 w-16 animate-pulse rounded-lg bg-[#F1F2F4]" />
          ) : (
            <p
              className={`mt-2 text-[30px] font-semibold leading-none tracking-[-0.055em] tabular-nums ${style.value}`}
            >
              {value.toLocaleString()}
            </p>
          )}
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.icon}`}
        >
          <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
        </div>
      </div>

      <p className="mt-4 text-[10px] leading-5 text-[#98A2B3]">
        {description}
      </p>
    </div>
  );
}

export const AdminClientsPage = () => {
  const [clients, setClients] = useState<AdminClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ClientFilter>("All");
  const [page, setPage] = useState(1);
  const [totalFromApi, setTotalFromApi] = useState<number | null>(null);

  const [creationNotice, setCreationNotice] = useState<{
    message: string;
    emailSent: boolean;
  } | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<AdminClient | null>(
    null
  );
  const [actionError, setActionError] = useState("");

  const loadClients = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/users?role=user", {
        credentials: "include",
        cache: "no-store",
      });

      const result = (await response.json().catch(() => ({}))) as ClientsApiResponse;

      if (!response.ok || result.success === false) {
        throw new Error(
          result.error || result.message || "Unable to load clients."
        );
      }

      setClients(extractClients(result));

      const apiTotal =
        typeof result.pagination?.total === "number"
          ? result.pagination.total
          : typeof result.total === "number"
            ? result.total
            : null;

      setTotalFromApi(apiTotal);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load clients."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClients();
  }, [loadClients]);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();

    return clients.filter((client) => {
      const name = `${client.fname ?? ""} ${client.lname ?? ""}`.toLowerCase();
      const email = String(client.email ?? "").toLowerCase();

      const matchesSearch =
        !query || name.includes(query) || email.includes(query);

      const matchesFilter =
        filter === "All" || normalizedStatus(client) === filter;

      return matchesSearch && matchesFilter;
    });
  }, [clients, search, filter]);

  const statusCounts = useMemo<Record<ClientStatus, number>>(() => {
    return clients.reduce(
      (counts, client) => {
        counts[normalizedStatus(client)] += 1;
        return counts;
      },
      {
        Active: 0,
        Invited: 0,
        Disabled: 0,
      }
    );
  }, [clients]);

  const pageCount = Math.max(1, Math.ceil(filteredClients.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);

  const visibleClients = filteredClients.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const openAddDialog = () => {
    setEditingClient(null);
    setActionError("");
    setCreationNotice(null);
    setDialogOpen(true);
  };

  const openEditDialog = (client: AdminClient) => {
    setEditingClient(client);
    setActionError("");
    setCreationNotice(null);
    setDialogOpen(true);
  };

  const handleToggleStatus = async (client: AdminClient) => {
    setActionError(
      `Account status changes for ${client.fname} ${client.lname} require a status field and an authorized server endpoint.`
    );
  };

  return (
    <motion.main
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto w-full max-w-[1800px] space-y-6 pb-10"
    >
      {/* Page introduction */}
      <motion.section
        variants={itemVariants}
        className="relative isolate overflow-hidden rounded-[22px] bg-[#0F172A] text-white shadow-[0_14px_40px_rgba(15,23,42,0.12)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-[#5FB3A2]/15 blur-3xl" />
          <div className="absolute -bottom-40 right-[25%] h-72 w-72 rounded-full bg-[#5FB3A2]/10 blur-3xl" />
          <div className="absolute inset-y-0 right-0 hidden w-[38%] border-l border-white/[0.06] lg:block" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#5FB3A2]/60 to-transparent" />
        </div>

        <div className="relative flex flex-col gap-7 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between lg:p-9">
          <div className="flex min-w-0 items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-[#8BD0C1] sm:flex">
              <Users size={21} strokeWidth={1.7} />
            </div>

            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2 text-[10px] font-medium tracking-wide text-white/45">
                <span>Workspace</span>
                <span className="text-white/20">/</span>
                <span className="text-[#8BD0C1]">Clients</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[25px] font-semibold tracking-[-0.045em] sm:text-[32px]">
                  Client management
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5FB3A2]/20 bg-[#5FB3A2]/10 px-2.5 py-1 text-[9px] font-medium text-[#A8DCCE]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                  Client workspace
                </span>
              </div>

              <p className="mt-2 max-w-xl text-[12px] leading-6 text-white/55 sm:text-[13px]">
                Manage client accounts, review invitations, and keep your
                client relationships organised in one place.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-white/45">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={13} className="text-[#8BD0C1]" />
                  Account directory
                </span>
                <span className="inline-flex items-center gap-2">
                  <Mail size={13} className="text-[#8BD0C1]" />
                  Onboarding management
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col lg:items-end">
            <button
              type="button"
              onClick={openAddDialog}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#5FB3A2] px-5 py-3 text-[11px] font-semibold text-[#0F172A] shadow-[0_6px_20px_rgba(95,179,162,0.16)] transition hover:bg-[#79C5B5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8DCCE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
            >
              <UserRoundPlus size={15} />
              Add new client
              <ArrowUpRight size={14} className="ml-1 opacity-60" />
            </button>

            <button
              type="button"
              onClick={() => void loadClients()}
              disabled={loading}
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 text-[10px] font-medium text-white/70 transition hover:border-white/20 hover:bg-white/[0.09] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
              {loading ? "Refreshing directory..." : "Refresh directory"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-white/[0.025] px-5 py-3 sm:px-7 lg:px-9">
          <div className="flex items-center gap-2">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                error
                  ? "bg-[#D18A87]"
                  : loading
                    ? "animate-pulse bg-[#D6B16D]"
                    : "bg-[#5FB3A2]"
              }`}
            />
            <span className="text-[10px] text-white/55">
              {error
                ? "Unable to refresh client data"
                : loading
                  ? "Loading client directory..."
                  : "Client directory is up to date"}
            </span>
          </div>

          <span className="text-[10px] tabular-nums text-white/35">
            {loading
              ? "Updating account records"
              : `${clients.length.toLocaleString()} records loaded`}
          </span>
        </div>
      </motion.section>

      {/* Directory overview */}
      <motion.section variants={itemVariants}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-[#4C9F8E]">
              Directory overview
            </p>
            <h2 className="mt-1 text-[16px] font-semibold tracking-[-0.035em] text-[#0F172A]">
              Account summary
            </h2>
          </div>

          <p className="text-[10px] text-[#98A2B3]">
            {loading
              ? "Updating statistics..."
              : `${filteredClients.length.toLocaleString()} matching ${
                  filteredClients.length === 1 ? "account" : "accounts"
                }`}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            label="Total clients"
            value={totalFromApi ?? clients.length}
            description="Client accounts in the directory"
            icon={Users}
            tone="neutral"
            loading={loading}
          />

          <OverviewCard
            label="Active accounts"
            value={statusCounts.Active}
            description="Accounts currently marked active"
            icon={UserCheck}
            tone="green"
            loading={loading}
          />

          <OverviewCard
            label="Pending invitations"
            value={statusCounts.Invited}
            description="Accounts awaiting acceptance"
            icon={ArrowDownRight}
            tone="amber"
            loading={loading}
          />

          <OverviewCard
            label="Disabled accounts"
            value={statusCounts.Disabled}
            description="Accounts marked as disabled"
            icon={Ban}
            tone="rose"
            loading={loading}
          />
        </div>
      </motion.section>

      {/* Success feedback */}
      {creationNotice && (
        <motion.div
          variants={itemVariants}
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-[#CFE5DC] bg-[#F0F7F3] p-4"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#397B62] shadow-sm">
            <CheckCircle2 size={17} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-[#245C45]">
              Client account saved
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[#397B62]">
              {creationNotice.message}
            </p>
            <p className="mt-1 text-[10px] text-[#54816D]">
              {creationNotice.emailSent
                ? "The onboarding email was sent."
                : "The account was saved, but onboarding email delivery was not confirmed."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCreationNotice(null)}
            aria-label="Dismiss success message"
            className="rounded-lg p-1.5 text-[#54816D] transition hover:bg-[#E2F0E9]"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}

      {/* Action feedback */}
      {actionError && (
        <motion.div
          variants={itemVariants}
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-[#EADBB9] bg-[#FBF7ED] p-4"
        >
          <CircleAlert size={16} className="mt-0.5 shrink-0 text-[#A77B32]" />
          <p className="flex-1 text-[11px] leading-5 text-[#80632C]">
            {actionError}
          </p>
          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Dismiss message"
            className="shrink-0 rounded-lg p-1 text-[#A77B32] transition hover:bg-[#F4EBD7]"
          >
            <X size={14} />
          </button>
        </motion.div>
      )}

      {/* Loading error */}
      {error && (
        <motion.div
          variants={itemVariants}
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-[#EBD5D3] bg-[#FBF2F1] p-4 sm:flex-row sm:items-center"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#B65B58] shadow-sm">
            <CircleAlert size={16} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-[#873F3D]">
              We couldn&apos;t load the client directory
            </p>
            <p className="mt-1 break-words text-[10px] leading-5 text-[#A15A56]">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadClients()}
            disabled={loading}
            className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#EBD5D3] bg-white px-3.5 text-[10px] font-semibold text-[#873F3D] transition hover:bg-[#FFF9F8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={12}
              className={loading ? "animate-spin" : ""}
            />
            Try again
          </button>
        </motion.div>
      )}

      {/* Client directory */}
      <motion.section
        variants={itemVariants}
        className="min-w-0 overflow-hidden rounded-[20px] border border-[#E9E6E0] bg-white shadow-[0_3px_16px_rgba(15,23,42,0.025)]"
      >
        <div className="border-b border-[#EEECE7] px-4 py-5 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[13px] font-semibold tracking-[-0.02em] text-[#0F172A]">
                  All clients
                </h2>
                <span className="rounded-md bg-[#EAF4F1] px-2 py-0.5 text-[9px] font-semibold text-[#397B62]">
                  Directory
                </span>
              </div>
              <p className="mt-1 text-[10px] leading-5 text-[#98A2B3]">
                Search accounts, filter by status, or manage client details.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] px-3 py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
              <span className="text-[10px] font-medium tabular-nums text-[#667085]">
                {loading
                  ? "Loading..."
                  : `${filteredClients.length.toLocaleString()} results`}
              </span>
            </div>
          </div>

          <ClientsToolbar
            search={search}
            onSearchChange={setSearch}
            filter={filter}
            onFilterChange={setFilter}
            onAddClient={openAddDialog}
          />
        </div>

        <div className="min-w-0">
          <ClientsTable
            clients={visibleClients}
            loading={loading}
            onEdit={openEditDialog}
            onToggleStatus={handleToggleStatus}
          />
        </div>

        <div className="border-t border-[#EEECE7] bg-[#FCFBF9] px-4 py-3 sm:px-6">
          <ClientsPagination
            page={currentPage}
            pageSize={PAGE_SIZE}
            total={filteredClients.length}
            onPageChange={setPage}
          />
        </div>
      </motion.section>

      {/* Server pagination notice */}
      {totalFromApi !== null && totalFromApi > clients.length && (
        <motion.div
          variants={itemVariants}
          className="flex items-start gap-3 rounded-2xl border border-[#E9E6E0] bg-[#F8F7F4] p-4"
        >
          <CircleAlert
            size={15}
            className="mt-0.5 shrink-0 text-[#A77B32]"
          />
          <p className="text-[10px] leading-5 text-[#667085]">
            The API reports{" "}
            <strong className="font-semibold text-[#344054]">
              {totalFromApi.toLocaleString()} clients
            </strong>
            , but only {clients.length.toLocaleString()} were returned. If
            your endpoint paginates results, connect server-side pagination
            to browse the complete directory.
          </p>
        </motion.div>
      )}

      <AddClientDialog
        open={dialogOpen}
        client={editingClient}
        onClose={() => setDialogOpen(false)}
        onSaved={(message, emailSent) => {
          setCreationNotice({ message, emailSent });
          setDialogOpen(false);
          void loadClients();
        }}
      />
    </motion.main>
  );
};