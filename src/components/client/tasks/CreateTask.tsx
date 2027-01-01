
"use client";

import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Loader2,
  Plus,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { FormEvent } from "react";

interface Project {
  _id: string;
  title: string;
  type?: string;
}

interface Assignee {
  _id: string;
  fname: string;
  lname: string;
  email: string;
  image?: string | null;
  role: "user" | "admin";
}

interface CreateTaskProps {
  onCreated?: () => void | Promise<void>;
}

interface FormState {
  project: string;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  assignedUser: string;
  dueDate: string;
}

const initialForm: FormState = {
  project: "",
  title: "",
  description: "",
  priority: "Medium",
  assignedUser: "",
  dueDate: "",
};

const inputClass =
  "h-11 w-full rounded-xl border border-[#E9E6E0] bg-white px-3.5 text-sm text-[#0F172A] outline-none transition placeholder:text-[#98A2B3] hover:border-[#D6D2CA] focus:border-[#5FB3A2] focus:ring-4 focus:ring-[#EAF4F1] disabled:cursor-not-allowed disabled:bg-[#F8F7F4]";

const labelClass =
  "mb-2 block text-[13px] font-semibold text-[#344054]";

export const CreateTask = ({ onCreated }: CreateTaskProps) => {
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [assignees, setAssignees] = useState<Assignee[]>([]);
  const [form, setForm] = useState<FormState>(initialForm);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    const loadOptions = async () => {
      try {
        setLoadingOptions(true);
        setError("");

        const [projectsResponse, assigneesResponse] =
          await Promise.all([
            fetch("/api/projects", {
              credentials: "include",
              cache: "no-store",
            }),
            fetch("/api/tasks/assignees", {
              credentials: "include",
              cache: "no-store",
            }),
          ]);

        const projectsData = await projectsResponse.json();
        const assigneesData = await assigneesResponse.json();

        if (!projectsResponse.ok) {
          throw new Error(
            projectsData?.error || "Unable to load projects."
          );
        }

        if (!assigneesResponse.ok) {
          throw new Error(
            assigneesData?.error || "Unable to load assignees."
          );
        }

        const loadedProjects: Project[] =
          projectsData?.projects ?? projectsData?.data ?? [];

        const loadedAssignees: Assignee[] =
          assigneesData?.users ?? assigneesData?.data ?? [];

        if (cancelled) return;

        setProjects(loadedProjects);
        setAssignees(loadedAssignees);

        setForm((current) => ({
          ...current,
          project: current.project || loadedProjects[0]?._id || "",
          assignedUser:
            current.assignedUser || loadedAssignees[0]?._id || "",
        }));
      } catch (err) {
        console.error("LOAD CREATE TASK OPTIONS ERROR:", err);

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load task options."
          );
        }
      } finally {
        if (!cancelled) setLoadingOptions(false);
      }
    };

    void loadOptions();

    return () => {
      cancelled = true;
    };
  }, [open]);

  const close = () => {
    if (submitting) return;

    setOpen(false);
    setError("");
    setSuccess("");
    setForm(initialForm);
  };

  const updateField = <K extends keyof FormState>(
    field: K,
    value: FormState[K]
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.project) {
      setError("Please select a project.");
      return;
    }

    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    if (!form.assignedUser) {
      setError("Please select who this task should be assigned to.");
      return;
    }

    try {
      setSubmitting(true);

      const selectedAssignee = assignees.find(
        (person) => person._id === form.assignedUser
      );

      if (!selectedAssignee) {
        throw new Error("The selected assignee could not be found.");
      }

      const assignedTo =
        selectedAssignee.role === "admin" ? "admin" : "client";

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          project: form.project,
          title: form.title.trim(),
          description: form.description.trim(),
          priority: form.priority,
          assignedTo,
          assignedUser: form.assignedUser,
          dueDate: form.dueDate || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Unable to create task.");
      }

      setSuccess("Your task has been created successfully.");

      await onCreated?.();

      window.setTimeout(() => {
        setOpen(false);
        setForm(initialForm);
        setSuccess("");
      }, 900);
    } catch (err) {
      console.error("CREATE TASK ERROR:", err);

      setError(
        err instanceof Error ? err.message : "Unable to create task."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B2944] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5FB3A2]/25"
      >
        <Plus size={17} strokeWidth={2} />
        Create task
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 z-40 bg-[#0F172A]/45 backdrop-blur-sm"
            />

            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-6">
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{
                  duration: 0.22,
                  ease: [0.22, 1, 0.36, 1],
                }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-task-title"
                className="my-auto w-full max-w-[560px] overflow-hidden rounded-[24px] border border-[#E9E6E0] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.2)]"
              >
                <div className="relative overflow-hidden bg-[#0F172A] px-6 py-6 text-white sm:px-7">
                  <div className="pointer-events-none absolute -right-12 -top-24 h-56 w-56 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -right-4 -top-16 h-40 w-40 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -bottom-20 right-24 h-36 w-36 rounded-full bg-[#5FB3A2]/20 blur-3xl" />

                  <div className="relative flex items-start justify-between gap-4">
                    <div>
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#5FB3A2]/15 text-[#76C6B3]">
                        <ClipboardList size={20} />
                      </div>

                      <h2
                        id="create-task-title"
                        className="text-xl font-semibold tracking-tight"
                      >
                        Create a task
                      </h2>

                      <p className="mt-1.5 max-w-sm text-sm leading-6 text-white/65">
                        Add an action item and assign it to the right person.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={close}
                      disabled={submitting}
                      aria-label="Close dialog"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-40"
                    >
                      <X size={17} />
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-[#F0D7D5] bg-[#F8EEEE] p-3.5"
                    >
                      <AlertCircle
                        size={17}
                        className="mt-0.5 shrink-0 text-[#B65B58]"
                      />
                      <p className="text-sm leading-5 text-[#9D4946]">
                        {error}
                      </p>
                    </div>
                  )}

                  {success && (
                    <div
                      role="status"
                      className="flex items-start gap-3 rounded-xl border border-[#D6E8DD] bg-[#EDF5F0] p-3.5"
                    >
                      <Check
                        size={17}
                        className="mt-0.5 shrink-0 text-[#397B62]"
                      />
                      <p className="text-sm leading-5 text-[#397B62]">
                        {success}
                      </p>
                    </div>
                  )}

                  {loadingOptions ? (
                    <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl bg-[#F8F7F4]">
                      <Loader2
                        size={22}
                        className="animate-spin text-[#5FB3A2]"
                      />
                      <p className="text-sm text-[#667085]">
                        Preparing your task workspace...
                      </p>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label htmlFor="task-project" className={labelClass}>
                          Project
                        </label>
                        <div className="relative">
                          <select
                            id="task-project"
                            value={form.project}
                            onChange={(event) =>
                              updateField("project", event.target.value)
                            }
                            className={`${inputClass} appearance-none pr-10`}
                            required
                          >
                            <option value="">Select a project</option>
                            {projects.map((project) => (
                              <option key={project._id} value={project._id}>
                                {project.title}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                          />
                        </div>
                        {projects.length === 0 && (
                          <p className="mt-2 text-xs text-[#A77B32]">
                            No projects are currently available.
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="task-title" className={labelClass}>
                          Task title
                        </label>
                        <input
                          id="task-title"
                          type="text"
                          value={form.title}
                          onChange={(event) =>
                            updateField("title", event.target.value)
                          }
                          placeholder="e.g. Review homepage content"
                          maxLength={150}
                          className={inputClass}
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="task-description" className={labelClass}>
                          Description
                          <span className="ml-1.5 font-normal text-[#98A2B3]">
                            (Optional)
                          </span>
                        </label>
                        <textarea
                          id="task-description"
                          value={form.description}
                          onChange={(event) =>
                            updateField("description", event.target.value)
                          }
                          placeholder="Add requirements, context or any helpful details..."
                          rows={4}
                          className="w-full resize-y rounded-xl border border-[#E9E6E0] bg-white px-3.5 py-3 text-sm leading-6 text-[#0F172A] outline-none transition placeholder:text-[#98A2B3] hover:border-[#D6D2CA] focus:border-[#5FB3A2] focus:ring-4 focus:ring-[#EAF4F1]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="task-assignee" className={labelClass}>
                            Assign to
                          </label>
                          <div className="relative">
                            <UserRound
                              size={16}
                              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                            />
                            <select
                              id="task-assignee"
                              value={form.assignedUser}
                              onChange={(event) =>
                                updateField("assignedUser", event.target.value)
                              }
                              className={`${inputClass} appearance-none pl-10 pr-9`}
                              required
                            >
                              <option value="">Select a person</option>
                              {assignees.map((person) => (
                                <option key={person._id} value={person._id}>
                                  {person.fname} {person.lname}
                                  {" · "}
                                  {person.role === "admin" ? "Admin" : "Client"}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              size={16}
                              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                            />
                          </div>
                          {assignees.length === 0 && (
                            <p className="mt-2 text-xs text-[#A77B32]">
                              No assignees are available.
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="task-priority" className={labelClass}>
                            Priority
                          </label>
                          <div className="relative">
                            <select
                              id="task-priority"
                              value={form.priority}
                              onChange={(event) =>
                                updateField(
                                  "priority",
                                  event.target.value as FormState["priority"]
                                )
                              }
                              className={`${inputClass} appearance-none pr-9`}
                            >
                              <option value="Low">Low</option>
                              <option value="Medium">Medium</option>
                              <option value="High">High</option>
                              <option value="Urgent">Urgent</option>
                            </select>
                            <ChevronDown
                              size={16}
                              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="task-due-date" className={labelClass}>
                          Due date
                          <span className="ml-1.5 font-normal text-[#98A2B3]">
                            (Optional)
                          </span>
                        </label>
                        <div className="relative">
                          <CalendarDays
                            size={16}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                          />
                          <input
                            id="task-due-date"
                            type="date"
                            value={form.dueDate}
                            onChange={(event) =>
                              updateField("dueDate", event.target.value)
                            }
                            className={`${inputClass} pl-10`}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="flex flex-col-reverse gap-2 border-t border-[#F0EDE8] pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={close}
                      disabled={submitting}
                      className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#E9E6E0] px-5 text-sm font-semibold text-[#667085] transition hover:bg-[#F8F7F4] hover:text-[#0F172A] disabled:opacity-40"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        submitting ||
                        loadingOptions ||
                        projects.length === 0 ||
                        assignees.length === 0
                      }
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B2944] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Creating task...
                        </>
                      ) : (
                        <>
                          <Plus size={16} />
                          Create task
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <div className="h-1 bg-gradient-to-r from-[#5FB3A2] via-[#76C6B3] to-[#EAF4F1]" />
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
