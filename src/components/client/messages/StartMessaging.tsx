
"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  Loader2,
  MessageSquarePlus,
  X,
  AlertCircle,
  FolderKanban,
  Users,
} from "lucide-react";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

interface Project {
  _id: string;
  title: string;
  type?: string;
}

interface Recipient {
  _id: string;
  fname?: string;
  lname?: string;
  email?: string;
  role?: "user" | "admin";
}

interface Task {
  _id: string;
  title: string;
  status?: string;
  priority?: string;
}

interface StartMessagingProps {
  onStarted?: (message: any) => void;
  compact?: boolean;
}

export const StartMessaging = ({
  onStarted,
  compact = false,
}: StartMessagingProps) => {
  const [open, setOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [projectId, setProjectId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [taskId, setTaskId] = useState("");
  const [content, setContent] = useState("");

  const [loadingProjects, setLoadingProjects] = useState(false);
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  const selectedProject = useMemo(
    () => projects.find((project) => project._id === projectId),
    [projects, projectId]
  );

  const selectedRecipient = useMemo(
    () => recipients.find((recipient) => recipient._id === recipientId),
    [recipients, recipientId]
  );

  useEffect(() => {
    if (!open) return;

    const loadProjects = async () => {
      try {
        setLoadingProjects(true);
        setError("");

        const response = await fetch("/api/projects?limit=100", {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || "Unable to load projects.");
        }

        const items = Array.isArray(data)
          ? data
          : data.projects ?? [];

        setProjects(items);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    };

    loadProjects();
  }, [open]);

  useEffect(() => {
    if (!projectId) {
      setRecipients([]);
      setTasks([]);
      setRecipientId("");
      setTaskId("");
      return;
    }

    const loadProjectData = async () => {
      try {
        setLoadingRecipients(true);
        setLoadingTasks(true);
        setError("");

        const [recipientResponse, taskResponse] = await Promise.all([
          fetch(
            `/api/tasks/assignees?projectId=${encodeURIComponent(projectId)}`,
            { credentials: "include" }
          ),
          fetch(
            `/api/tasks?project=${encodeURIComponent(projectId)}&limit=100`,
            { credentials: "include" }
          ),
        ]);

        const recipientData = await recipientResponse.json();
        const taskData = await taskResponse.json();

        if (!recipientResponse.ok) {
          throw new Error(
            recipientData?.error || "Unable to load recipients."
          );
        }

        if (!taskResponse.ok) {
          throw new Error(
            taskData?.error || "Unable to load project tasks."
          );
        }

        const recipientItems = Array.isArray(recipientData)
          ? recipientData
          : recipientData.assignees ?? recipientData.users ?? [];

        const taskItems = Array.isArray(taskData)
          ? taskData
          : taskData.tasks ?? [];

        setRecipients(recipientItems);
        setTasks(taskItems);

        setRecipientId("");
        setTaskId("");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load project information."
        );
      } finally {
        setLoadingRecipients(false);
        setLoadingTasks(false);
      }
    };

    loadProjectData();
  }, [projectId]);

  const close = () => {
    if (sending) return;

    setOpen(false);
    setError("");
    setProjectId("");
    setRecipientId("");
    setTaskId("");
    setContent("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!projectId || !recipientId || !content.trim()) {
      setError("Select a project, recipient, and enter a message.");
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          projectId,
          recipientId,
          content: content.trim(),
          ...(taskId ? { taskId } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error || "Unable to start conversation."
        );
      }

      const createdMessage = data.message;

      setOpen(false);
      setProjectId("");
      setRecipientId("");
      setTaskId("");
      setContent("");

      onStarted?.(createdMessage);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start conversation."
      );
    } finally {
      setSending(false);
    }
  };

  const fieldClass =
    "h-11 w-full appearance-none rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-3.5 pr-10 text-[12px] text-[#0F172A] outline-none transition-all focus:border-[#5FB3A2] focus:bg-white disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass =
    "mb-2 block text-[11px] font-semibold text-[#344054]";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={[
          "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0F172A] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#1C2944] hover:shadow-md active:scale-[0.98]",
          compact
            ? "h-10 px-3 text-[11px]"
            : "h-10 px-4 text-[12px]",
        ].join(" ")}
      >
        <MessageSquarePlus
          className="h-4 w-4"
          strokeWidth={1.8}
        />

        <span>{compact ? "New" : "Start Messaging"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#0F172A]/45 px-4 py-6 backdrop-blur-[3px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close();
            }}
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 16,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: 10,
                scale: 0.98,
              }}
              transition={{
                duration: 0.2,
                ease: [0.22, 1, 0.36, 1] as const,
              }}
              className="my-auto w-full max-w-[500px] overflow-hidden rounded-[22px] border border-[#E9E6E0] bg-white shadow-[0_30px_90px_rgba(15,23,42,0.2)]"
            >
              {/* Modal header */}
              <div className="relative isolate overflow-hidden bg-[#0F172A] px-5 py-6 sm:px-7">
                <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-white/[0.08]" />
                <div className="pointer-events-none absolute -right-4 -top-16 h-48 w-48 rounded-full border border-white/[0.08]" />
                <div className="pointer-events-none absolute right-10 top-5 h-24 w-24 rounded-full bg-[#5FB3A2]/15 blur-3xl" />

                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#76C6B3]">
                      <MessageSquarePlus
                        size={18}
                        strokeWidth={1.8}
                      />
                    </div>

                    <h2 className="text-[20px] font-semibold tracking-[-0.03em] text-white sm:text-[22px]">
                      Start a conversation
                    </h2>

                    <p className="mt-1.5 max-w-[320px] text-[12px] leading-relaxed text-white/55">
                      Reach out to your project team and keep everything in one place.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={close}
                    disabled={sending}
                    aria-label="Close dialog"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
                  >
                    <X size={17} strokeWidth={1.8} />
                  </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] via-[#76C6B3] to-transparent" />
              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                className="space-y-5 px-5 py-6 sm:px-7"
              >
                {error && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#F1D9D7] bg-[#F8EEEE] px-3.5 py-3 text-[11px] leading-relaxed text-[#B65B58]">
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      strokeWidth={1.8}
                    />
                    <span>{error}</span>
                  </div>
                )}

                {/* Project */}
                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <FolderKanban size={14} className="text-[#5FB3A2]" />
                      Project
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      value={projectId}
                      onChange={(event) =>
                        setProjectId(event.target.value)
                      }
                      disabled={loadingProjects || sending}
                      className={fieldClass}
                    >
                      <option value="">
                        {loadingProjects
                          ? "Loading projects..."
                          : "Select a project"}
                      </option>

                      {projects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.title}
                          {project.type ? ` · ${project.type}` : ""}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                  </div>
                </div>

                {/* Recipient */}
                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-2">
                      <Users size={14} className="text-[#5FB3A2]" />
                      Recipient
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      value={recipientId}
                      onChange={(event) =>
                        setRecipientId(event.target.value)
                      }
                      disabled={
                        !projectId ||
                        loadingRecipients ||
                        sending
                      }
                      className={fieldClass}
                    >
                      <option value="">
                        {!projectId
                          ? "Select a project first"
                          : loadingRecipients
                            ? "Loading recipients..."
                            : "Select a recipient"}
                      </option>

                      {recipients.map((recipient) => {
                        const name =
                          `${recipient.fname ?? ""} ${recipient.lname ?? ""}`.trim();

                        return (
                          <option
                            key={recipient._id}
                            value={recipient._id}
                          >
                            {name || recipient.email}
                            {recipient.role ? ` · ${recipient.role}` : ""}
                          </option>
                        );
                      })}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                  </div>
                </div>

                {/* Task */}
                <div>
                  <label className={labelClass}>
                    Related task
                    <span className="ml-1.5 font-normal text-[#98A2B3]">
                      Optional
                    </span>
                  </label>

                  <div className="relative">
                    <select
                      value={taskId}
                      onChange={(event) =>
                        setTaskId(event.target.value)
                      }
                      disabled={
                        !projectId ||
                        loadingTasks ||
                        sending
                      }
                      className={fieldClass}
                    >
                      <option value="">
                        {!projectId
                          ? "Select a project first"
                          : loadingTasks
                            ? "Loading tasks..."
                            : "General conversation"}
                      </option>

                      {tasks.map((task) => (
                        <option key={task._id} value={task._id}>
                          {task.title}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className={labelClass + " mb-0"}>
                      Your message
                    </label>

                    <span className="text-[10px] tabular-nums text-[#98A2B3]">
                      {content.length}/5000
                    </span>
                  </div>

                  <textarea
                    value={content}
                    onChange={(event) =>
                      setContent(event.target.value)
                    }
                    disabled={sending}
                    maxLength={5000}
                    rows={5}
                    placeholder="Write a message to your project team..."
                    className="w-full resize-none rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-3.5 py-3 text-[12px] leading-relaxed text-[#0F172A] outline-none transition-all placeholder:text-[#98A2B3] focus:border-[#5FB3A2] focus:bg-white disabled:opacity-60"
                  />
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#E9E6E0] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    {selectedProject && (
                      <p className="truncate text-[10px] text-[#667085]">
                        {selectedProject.title}
                        {selectedRecipient
                          ? ` → ${selectedRecipient.fname ?? ""} ${selectedRecipient.lname ?? ""}`.trim()
                          : ""}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={
                      sending ||
                      !projectId ||
                      !recipientId ||
                      !content.trim()
                    }
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-[11px] font-semibold text-white shadow-sm transition-all hover:bg-[#1C2944] disabled:cursor-not-allowed disabled:bg-[#E9E6E0] disabled:text-[#98A2B3] disabled:shadow-none"
                  >
                    {sending ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          strokeWidth={1.8}
                        />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Check size={15} strokeWidth={2} />
                        Start conversation
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
