
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  Plus,
  X,
  FolderKanban,
  CalendarDays,
  Users,
} from "lucide-react";

type UserRole = "user" | "admin";
type DialogMode = "request" | "create" | null;

type Account = {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  role?: UserRole;
};

type ProjectActionDialogsProps = {
  role: UserRole | null;
  onProjectCreated?: () => void | Promise<void>;
};

type FormFeedback = {
  type: "success" | "error";
  message: string;
};

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-3.5 text-[12px] text-[#0F172A] outline-none transition-all placeholder:text-[#98A2B3] focus:border-[#5FB3A2] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";

const labelClass =
  "block text-[11px] font-semibold text-[#344054]";

const initialRequestForm = {
  title: "",
  type: "",
  description: "",
  assignedAdmin: "",
  preferredStartDate: "",
  preferredDeadline: "",
};

const initialProjectForm = {
  title: "",
  type: "",
  description: "",
  client: "",
  startDate: "",
  deadline: "",
  status: "Planning",
  progress: "0",
};

export default function ProjectActionDialogs({
  role,
  onProjectCreated,
}: ProjectActionDialogsProps) {
  const [mode, setMode] = useState<DialogMode>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FormFeedback | null>(null);

  const [requestForm, setRequestForm] = useState(initialRequestForm);
  const [projectForm, setProjectForm] = useState(initialProjectForm);

  const closeDialog = useCallback(() => {
    if (submitting) return;

    setMode(null);
    setFeedback(null);
    setRequestForm(initialRequestForm);
    setProjectForm(initialProjectForm);
  }, [submitting]);

  useEffect(() => {
    if (!mode) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, closeDialog]);

  useEffect(() => {
    if (!mode) return;

    const controller = new AbortController();

    async function loadAccounts() {
      setAccountsLoading(true);
      setAccounts([]);
      setFeedback(null);

      const endpoint =
        mode === "create"
          ? "/api/projects/assignees"
          : "/api/project-requests/admin";

      try {
        const response = await fetch(endpoint, {
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load accounts.");
        }

        const list: Account[] =
          mode === "create"
            ? data.users ?? []
            : data.admins ?? [];

        setAccounts(list);
      } catch (error) {
        if (
          error instanceof Error &&
          error.name === "AbortError"
        ) {
          return;
        }

        setFeedback({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Unable to load accounts.",
        });
      } finally {
        if (!controller.signal.aborted) {
          setAccountsLoading(false);
        }
      }
    }

    void loadAccounts();

    return () => controller.abort();
  }, [mode]);

  if (!role) return null;

  const isAdmin = role === "admin";
  const isRequest = mode === "request";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!mode || submitting) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const payload = isRequest
        ? {
            title: requestForm.title.trim(),
            type: requestForm.type.trim(),
            description: requestForm.description.trim(),
            assignedAdmin: requestForm.assignedAdmin,
            preferredStartDate:
              requestForm.preferredStartDate || undefined,
            preferredDeadline:
              requestForm.preferredDeadline || undefined,
          }
        : {
            title: projectForm.title.trim(),
            type: projectForm.type.trim(),
            description: projectForm.description.trim(),
            client: projectForm.client,
            startDate: projectForm.startDate,
            deadline: projectForm.deadline,
            status: projectForm.status,
            progress: Number(projectForm.progress),
          };

      const response = await fetch(
        isRequest ? "/api/project-requests" : "/api/projects",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            (isRequest
              ? "Unable to submit the request."
              : "Unable to create the project.")
        );
      }

      setFeedback({
        type: "success",
        message: isRequest
          ? "Your project request has been submitted for review."
          : "The project has been created successfully.",
      });

      if (!isRequest) {
        await onProjectCreated?.();
      }
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  const succeeded = feedback?.type === "success";

  const selectClass = `${inputClass} appearance-none pr-10`;

  return (
    <>
      {/* Floating action */}
      <div className="fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7">
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setMode(isAdmin ? "create" : "request");
          }}
          className="group inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-[#0F172A] px-4 py-3 text-[12px] font-semibold text-white shadow-[0_8px_28px_rgba(15,23,42,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1C2944] hover:shadow-[0_12px_32px_rgba(15,23,42,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2 active:scale-[0.98] sm:px-5"
        >
          <Plus
            size={17}
            strokeWidth={2}
            className="text-[#76C6B3] transition-transform duration-200 group-hover:rotate-90"
          />
          <span>
            {isAdmin
              ? "Create a new project"
              : "Request a new project"}
          </span>
        </button>
      </div>

      {/* Dialog */}
      {mode && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-[#0F172A]/50 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDialog();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-dialog-title"
            className="max-h-[94dvh] w-full max-w-[680px] overflow-y-auto rounded-t-[24px] border border-[#E9E6E0] bg-white shadow-[0_30px_90px_rgba(15,23,42,0.2)] sm:rounded-[24px]"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 overflow-hidden border-b border-white/5 bg-[#0F172A] px-5 py-6 sm:px-8 sm:py-7">
              <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/[0.07]" />
              <div className="pointer-events-none absolute -right-5 -top-16 h-48 w-48 rounded-full border border-white/[0.07]" />
              <div className="pointer-events-none absolute right-12 top-8 h-28 w-28 rounded-full bg-[#5FB3A2]/20 blur-3xl" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-[#76C6B3]">
                    <FolderKanban size={19} strokeWidth={1.8} />
                  </div>

                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#76C6B3]">
                    {isAdmin ? "Project workspace" : "Project enquiry"}
                  </p>

                  <h2
                    id="project-dialog-title"
                    className="mt-2 text-[22px] font-semibold tracking-[-0.035em] text-white sm:text-[26px]"
                  >
                    {isAdmin
                      ? "Create a new project"
                      : "Request a new project"}
                  </h2>

                  <p className="mt-2 max-w-lg text-[12px] leading-relaxed text-white/55">
                    {isAdmin
                      ? "Set up the project, choose its owner, and define its timeline."
                      : "Tell us what you need. An administrator will review your request."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={submitting}
                  aria-label="Close dialog"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] via-[#76C6B3] to-transparent" />
            </div>

            {succeeded ? (
              <div className="px-5 py-12 text-center sm:px-8">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
                  <CheckCircle2 size={27} strokeWidth={1.8} />
                </div>

                <h3 className="mt-5 text-[19px] font-semibold tracking-tight text-[#0F172A]">
                  {isAdmin ? "Project created" : "Request received"}
                </h3>

                <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-[#667085]">
                  {feedback?.message}
                </p>

                <button
                  type="button"
                  onClick={closeDialog}
                  className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-[#0F172A] px-6 text-[12px] font-semibold text-white transition hover:bg-[#1C2944]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="space-y-6 px-5 py-6 sm:px-8 sm:py-7">
                  {feedback?.type === "error" && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-[#F1D9D7] bg-[#F8EEEE] p-3.5 text-[12px] leading-relaxed text-[#B65B58]"
                    >
                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0"
                      />
                      <span>{feedback.message}</span>
                    </div>
                  )}

                  {/* Project details */}
                  <div>
                    <div className="mb-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5FB3A2]">
                        01 / Project details
                      </p>
                      <p className="mt-1 text-[12px] text-[#98A2B3]">
                        Give this project a name and describe its scope.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className={labelClass} htmlFor="project-title">
                          Project title <span className="text-[#B65B58]">*</span>
                        </label>
                        <input
                          id="project-title"
                          className={inputClass}
                          placeholder="e.g. Website redesign"
                          value={isRequest ? requestForm.title : projectForm.title}
                          onChange={(event) =>
                            isRequest
                              ? setRequestForm({
                                  ...requestForm,
                                  title: event.target.value,
                                })
                              : setProjectForm({
                                  ...projectForm,
                                  title: event.target.value,
                                })
                          }
                          maxLength={150}
                          required
                        />
                      </div>

                      <div>
                        <label className={labelClass} htmlFor="project-type">
                          Project type <span className="text-[#B65B58]">*</span>
                        </label>
                        <input
                          id="project-type"
                          className={inputClass}
                          placeholder="e.g. Web development, SEO, design"
                          value={isRequest ? requestForm.type : projectForm.type}
                          onChange={(event) =>
                            isRequest
                              ? setRequestForm({
                                  ...requestForm,
                                  type: event.target.value,
                                })
                              : setProjectForm({
                                  ...projectForm,
                                  type: event.target.value,
                                })
                          }
                          maxLength={100}
                          required
                        />
                      </div>

                      <div>
                        <label
                          className={labelClass}
                          htmlFor="project-description"
                        >
                          {isAdmin ? "Project description" : "What do you need?"}
                          <span className="text-[#B65B58]"> *</span>
                        </label>

                        <textarea
                          id="project-description"
                          className={`${inputClass} min-h-[120px] resize-y py-3 leading-relaxed`}
                          placeholder={
                            isAdmin
                              ? "Outline the scope, deliverables, and important details..."
                              : "Describe your goals, requirements, and expected outcome..."
                          }
                          value={
                            isRequest
                              ? requestForm.description
                              : projectForm.description
                          }
                          onChange={(event) =>
                            isRequest
                              ? setRequestForm({
                                  ...requestForm,
                                  description: event.target.value,
                                })
                              : setProjectForm({
                                  ...projectForm,
                                  description: event.target.value,
                                })
                          }
                          maxLength={5000}
                          required
                        />

                        <p className="mt-1.5 text-right text-[10px] tabular-nums text-[#98A2B3]">
                          {(isRequest
                            ? requestForm.description
                            : projectForm.description
                          ).length}
                          /5000
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[#E9E6E0]" />

                  {/* Assignment */}
                  <div>
                    <div className="mb-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5FB3A2]">
                        02 / Assignment
                      </p>
                      <p className="mt-1 text-[12px] text-[#98A2B3]">
                        Choose who this project or request belongs to.
                      </p>
                    </div>

                    <label
                      className={labelClass}
                      htmlFor="project-assignee"
                    >
                      <span className="flex items-center gap-2">
                        <Users size={14} className="text-[#5FB3A2]" />
                        {isAdmin ? "Assign project to" : "Send request to"}
                        <span className="text-[#B65B58]">*</span>
                      </span>
                    </label>

                    <div className="relative">
                      <select
                        id="project-assignee"
                        className={selectClass}
                        value={
                          isRequest
                            ? requestForm.assignedAdmin
                            : projectForm.client
                        }
                        onChange={(event) =>
                          isRequest
                            ? setRequestForm({
                                ...requestForm,
                                assignedAdmin: event.target.value,
                              })
                            : setProjectForm({
                                ...projectForm,
                                client: event.target.value,
                              })
                        }
                        required
                        disabled={accountsLoading}
                      >
                        <option value="">
                          {accountsLoading
                            ? "Loading accounts..."
                            : isAdmin
                              ? "Choose a client or administrator"
                              : "Choose an administrator"}
                        </option>

                        {accounts.map((account) => (
                          <option key={account._id} value={account._id}>
                            {account.fname} {account.lname} — {account.email}
                            {isAdmin
                              ? ` (${account.role === "admin" ? "Admin" : "Client"})`
                              : ""}
                          </option>
                        ))}
                      </select>

                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                    </div>

                    {!accountsLoading && accounts.length === 0 && (
                      <p className="mt-2 text-[11px] text-[#A77B32]">
                        No assignable accounts were found. Please try again later.
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#E9E6E0]" />

                  {/* Timeline */}
                  <div>
                    <div className="mb-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5FB3A2]">
                        03 / Timeline
                      </p>
                      <p className="mt-1 text-[12px] text-[#98A2B3]">
                        {isAdmin
                          ? "Define the project's delivery schedule."
                          : "Share your preferred project dates."}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          className={labelClass}
                          htmlFor="project-start-date"
                        >
                          <span className="flex items-center gap-2">
                            <CalendarDays size={14} className="text-[#5FB3A2]" />
                            {isAdmin ? "Start date" : "Preferred start date"}
                          </span>
                          {!isAdmin && (
                            <span className="ml-1 font-normal text-[#98A2B3]">
                              (optional)
                            </span>
                          )}
                          {isAdmin && (
                            <span className="text-[#B65B58]">*</span>
                          )}
                        </label>

                        <input
                          id="project-start-date"
                          type="date"
                          className={inputClass}
                          value={
                            isRequest
                              ? requestForm.preferredStartDate
                              : projectForm.startDate
                          }
                          onChange={(event) =>
                            isRequest
                              ? setRequestForm({
                                  ...requestForm,
                                  preferredStartDate: event.target.value,
                                })
                              : setProjectForm({
                                  ...projectForm,
                                  startDate: event.target.value,
                                })
                          }
                          required={!isRequest}
                        />
                      </div>

                      <div>
                        <label
                          className={labelClass}
                          htmlFor="project-deadline"
                        >
                          {isAdmin ? "Deadline" : "Preferred deadline"}
                          {!isAdmin && (
                            <span className="ml-1 font-normal text-[#98A2B3]">
                              (optional)
                            </span>
                          )}
                          {isAdmin && (
                            <span className="text-[#B65B58]">*</span>
                          )}
                        </label>

                        <input
                          id="project-deadline"
                          type="date"
                          className={inputClass}
                          value={
                            isRequest
                              ? requestForm.preferredDeadline
                              : projectForm.deadline
                          }
                          min={
                            isRequest
                              ? requestForm.preferredStartDate || undefined
                              : projectForm.startDate || undefined
                          }
                          onChange={(event) =>
                            isRequest
                              ? setRequestForm({
                                  ...requestForm,
                                  preferredDeadline: event.target.value,
                                })
                              : setProjectForm({
                                  ...projectForm,
                                  deadline: event.target.value,
                                })
                          }
                          required={!isRequest}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Admin-only settings */}
                  {isAdmin && (
                    <>
                      <div className="border-t border-[#E9E6E0]" />

                      <div>
                        <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5FB3A2]">
                          04 / Initial settings
                        </p>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              className={labelClass}
                              htmlFor="project-status"
                            >
                              Initial status
                            </label>

                            <div className="relative">
                              <select
                                id="project-status"
                                className={selectClass}
                                value={projectForm.status}
                                onChange={(event) =>
                                  setProjectForm({
                                    ...projectForm,
                                    status: event.target.value,
                                  })
                                }
                              >
                                {[
                                  "Planning",
                                  "In Progress",
                                  "Completed",
                                  "On Hold",
                                  "Cancelled",
                                ].map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>

                              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                            </div>
                          </div>

                          <div>
                            <label
                              className={labelClass}
                              htmlFor="project-progress"
                            >
                              Initial progress (%)
                            </label>

                            <input
                              id="project-progress"
                              type="number"
                              min={0}
                              max={100}
                              step={1}
                              className={inputClass}
                              value={projectForm.progress}
                              onChange={(event) =>
                                setProjectForm({
                                  ...projectForm,
                                  progress: event.target.value,
                                })
                              }
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#E9E6E0] bg-[#F9F8F6] px-5 py-4 sm:flex-row sm:justify-end sm:px-8">
                  <button
                    type="button"
                    onClick={closeDialog}
                    disabled={submitting}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white px-5 text-[12px] font-semibold text-[#667085] transition hover:bg-[#F4F2EE] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      accountsLoading ||
                      accounts.length === 0
                    }
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-[12px] font-semibold text-white transition hover:bg-[#1C2944] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting && (
                      <LoaderCircle size={15} className="animate-spin" />
                    )}

                    {submitting
                      ? isAdmin
                        ? "Creating project..."
                        : "Submitting request..."
                      : isAdmin
                        ? "Create project"
                        : "Submit request"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
