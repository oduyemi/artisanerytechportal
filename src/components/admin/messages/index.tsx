"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConversationList, type Conversation } from "./ConversationList";
import { MessageThread, type ThreadMessage } from "./MessageThread";
import { MessageComposer } from "./Composer";
import { MessageFilters, type MessageFilterOption } from "./Filters";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  Inbox,
  MessageSquare,
  Pencil,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";

interface ApiUser {
  _id: string;
  fname?: string;
  lname?: string;
  email?: string;
  image?: string | null;
  role?: string;
}

interface ApiProject {
  _id: string;
  title: string;
  type?: string;
  client?: ApiUser | string | null;
}

interface ApiMessage
  extends Omit<ThreadMessage, "sender" | "recipient"> {
  sender: ApiUser | string;
  recipient: ApiUser | string;
  project?: ApiProject | string | null;
  threadId: string;
}

interface ApiConversation {
  threadId: string;
  project: ApiProject;
  participant: ApiUser;
  lastMessage: ApiMessage;
  unreadCount: number;
}

interface AdminMessagesProps {
  currentUserId: string;
}

interface NewMessageProject {
  _id: string;
  title: string;
  clientId: string;
}

interface NewMessageRecipient {
  _id: string;
  name: string;
  email?: string;
}

function getId(
  value: string | { _id: string } | null | undefined
): string {
  if (!value) return "";
  return typeof value === "string" ? value : value._id;
}

function getFullName(user?: ApiUser | null): string {
  if (!user) return "Unknown user";

  return (
    `${user.fname ?? ""} ${user.lname ?? ""}`.trim() ||
    user.email ||
    "Unknown user"
  );
}

function getErrorMessage(
  data: { error?: string } | null,
  fallback: string
): string {
  return data?.error || fallback;
}

const statConfig = [
  {
    key: "conversations",
    label: "Conversations",
    description: "Across your project workspace",
    icon: Inbox,
    iconClass: "bg-[#EAF4F1] text-[#397B62]",
    accent: "bg-[#5FB3A2]",
  },
  {
    key: "unread",
    label: "Unread messages",
    description: "Conversations needing attention",
    icon: MessageSquare,
    iconClass: "bg-[#F8F2E7] text-[#A77B32]",
    accent: "bg-[#C69A4A]",
  },
  {
    key: "projects",
    label: "Active discussions",
    description: "Projects with conversations",
    icon: CheckCircle2,
    iconClass: "bg-[#EEF3F6] text-[#587F9B]",
    accent: "bg-[#587F9B]",
  },
] as const;

export const AdminMessages = ({
  currentUserId,
}: AdminMessagesProps) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [messages, setMessages] = useState<ThreadMessage[]>([]);

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [conversationError, setConversationError] = useState("");
  const [messageError, setMessageError] = useState("");

  const [selectedProject, setSelectedProject] = useState("all");
  const [selectedClient, setSelectedClient] = useState("all");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [newMessageProjects, setNewMessageProjects] = useState<
    NewMessageProject[]
  >([]);
  const [newMessageRecipients, setNewMessageRecipients] = useState<
    NewMessageRecipient[]
  >([]);

  const [newMessageProjectId, setNewMessageProjectId] = useState("");
  const [newMessageRecipientId, setNewMessageRecipientId] = useState("");

  const [loadingComposeOptions, setLoadingComposeOptions] = useState(false);
  const [sendingNewMessage, setSendingNewMessage] = useState(false);
  const [newMessageError, setNewMessageError] = useState("");

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    setConversationError("");

    try {
      const response = await fetch("/api/messages/conversations", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          getErrorMessage(data, "Unable to load conversations.")
        );
      }

      const normalized: Conversation[] = (
        data.conversations as ApiConversation[]
      ).map((item) => {
        const participant = item.participant;
        const lastMessage = item.lastMessage;

        return {
          threadId: item.threadId,
          projectId: item.project._id,
          projectTitle: item.project.title,
          clientId: participant._id,
          clientName: getFullName(participant),
          clientImage: participant.image ?? null,
          lastMessage:
            lastMessage.content?.trim() ||
            (lastMessage.attachments?.length
              ? `📎 ${lastMessage.attachments.length} attachment${
                  lastMessage.attachments.length === 1 ? "" : "s"
                }`
              : "No message content"),
          lastMessageAt: lastMessage.createdAt,
          unreadCount: item.unreadCount ?? 0,
          lastMessageSenderId: getId(lastMessage.sender),
          lastMessageSenderName:
            typeof lastMessage.sender === "string"
              ? "User"
              : getFullName(lastMessage.sender),
        };
      });

      setConversations(normalized);

      setSelectedKey((current) => {
        if (
          current &&
          normalized.some(
            (item) => `${item.projectId}:${item.threadId}` === current
          )
        ) {
          return current;
        }

        return current ? null : null;
      });
    } catch (error) {
      setConversationError(
        error instanceof Error
          ? error.message
          : "Unable to load conversations."
      );
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const openNewMessage = useCallback(async () => {
    setNewMessageOpen(true);
    setNewMessageError("");
    setNewMessageProjectId("");
    setNewMessageRecipientId("");
    setLoadingComposeOptions(true);

    try {
      const [projectsResponse, usersResponse] = await Promise.all([
        fetch("/api/projects", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/tasks/assignees", {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const [projectsData, usersData] = await Promise.all([
        projectsResponse.json(),
        usersResponse.json(),
      ]);

      if (!projectsResponse.ok || projectsData.success === false) {
        throw new Error(projectsData.error || "Unable to load projects.");
      }

      if (!usersResponse.ok || usersData.success === false) {
        throw new Error(usersData.error || "Unable to load clients.");
      }

      const rawProjects: ApiProject[] =
        projectsData.projects ?? projectsData.data ?? [];

      const rawUsers: ApiUser[] =
        usersData.users ?? usersData.data ?? [];

      const usersById = new Map(
        rawUsers.map((user) => [user._id, user])
      );

      const mappedProjects: NewMessageProject[] = rawProjects
        .map((project) => {
          const clientId =
            typeof project.client === "string"
              ? project.client
              : project.client?._id ?? "";

          return {
            _id: project._id,
            title: project.title,
            clientId,
          };
        })
        .filter((project) => Boolean(project._id && project.title));

      const mappedRecipients: NewMessageRecipient[] = rawUsers
        .filter((user) => Boolean(user._id))
        .map((user) => ({
          _id: user._id,
          name: getFullName(user),
          email: user.email,
        }));

      const projectsWithClients = mappedProjects.filter(
        (project) => project.clientId && usersById.has(project.clientId)
      );

      setNewMessageProjects(projectsWithClients);
      setNewMessageRecipients(mappedRecipients);

      if (projectsWithClients.length === 0) {
        setNewMessageError(
          "No projects with an identifiable client are available to message."
        );
      }
    } catch (error) {
      setNewMessageError(
        error instanceof Error
          ? error.message
          : "Unable to prepare a new message."
      );
    } finally {
      setLoadingComposeOptions(false);
    }
  }, []);

  const handleSendNewMessage = useCallback(
    async (content: string, attachments: File[]) => {
      if (!newMessageProjectId) {
        throw new Error("Please select a project.");
      }

      if (!newMessageRecipientId) {
        throw new Error("Please select a client.");
      }

      const messageContent = content.trim();

      if (!messageContent && attachments.length === 0) {
        throw new Error("Write a message or attach a file.");
      }

      if (messageContent.length > 5000) {
        throw new Error("Your message cannot exceed 5000 characters.");
      }

      const formData = new FormData();

      formData.append("projectId", newMessageProjectId);
      formData.append("recipientId", newMessageRecipientId);
      formData.append("content", messageContent);

      attachments.forEach((file) => {
        formData.append("attachments", file);
      });

      setSendingNewMessage(true);

      try {
        const response = await fetch("/api/messages", {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            getErrorMessage(data, "Unable to send your message.")
          );
        }

        const sentMessage = data.message as ApiMessage;

        setNewMessageOpen(false);
        setNewMessageProjectId("");
        setNewMessageRecipientId("");

        await loadConversations();

        if (sentMessage.threadId) {
          setSelectedKey(
            `${newMessageProjectId}:${sentMessage.threadId}`
          );
        } else {
          setSelectedKey(null);
        }

        setRefreshKey((value) => value + 1);
      } finally {
        setSendingNewMessage(false);
      }
    },
    [
      newMessageProjectId,
      newMessageRecipientId,
      loadConversations,
    ]
  );

  const handleMarkRead = useCallback(
    async (messageId: string) => {
      const target = messages.find(
        (message) => message._id === messageId
      );

      if (!target || getId(target.recipient) !== currentUserId) {
        return;
      }

      if (target.read) {
        return;
      }

      setMessages((current) =>
        current.map((message) =>
          message._id === messageId
            ? {
                ...message,
                read: true,
                readAt: new Date().toISOString(),
              }
            : message
        )
      );

      try {
        const response = await fetch(
          `/api/messages/${encodeURIComponent(messageId)}/read`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Unable to mark message as read."
          );
        }

        await loadConversations();
      } catch (error) {
        setMessages((current) =>
          current.map((message) =>
            message._id === messageId
              ? { ...message, read: false, readAt: null }
              : message
          )
        );

        console.error("Mark message as read failed:", error);
      }
    },
    [messages, currentUserId, loadConversations]
  );

  useEffect(() => {
    void loadConversations();
  }, [loadConversations, refreshKey]);

  const projectOptions = useMemo<MessageFilterOption[]>(() => {
    const unique = new Map<string, string>();

    conversations.forEach((conversation) => {
      unique.set(conversation.projectId, conversation.projectTitle);
    });

    return Array.from(unique, ([value, label]) => ({ value, label }));
  }, [conversations]);

  const clientOptions = useMemo<MessageFilterOption[]>(() => {
    const unique = new Map<string, string>();

    conversations.forEach((conversation) => {
      if (conversation.clientId) {
        unique.set(conversation.clientId, conversation.clientName);
      }
    });

    return Array.from(unique, ([value, label]) => ({ value, label }));
  }, [conversations]);

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      if (
        selectedProject !== "all" &&
        conversation.projectId !== selectedProject
      ) {
        return false;
      }

      if (
        selectedClient !== "all" &&
        conversation.clientId !== selectedClient
      ) {
        return false;
      }

      if (unreadOnly && conversation.unreadCount < 1) {
        return false;
      }

      return true;
    });
  }, [conversations, selectedProject, selectedClient, unreadOnly]);

  const selectedConversation = useMemo(() => {
    if (!selectedKey) return null;

    return (
      conversations.find(
        (item) => `${item.projectId}:${item.threadId}` === selectedKey
      ) ?? null
    );
  }, [conversations, selectedKey]);

  const loadThread = useCallback(async (conversation: Conversation) => {
    setLoadingMessages(true);
    setMessageError("");
    setMessages([]);

    try {
      const params = new URLSearchParams({
        projectId: conversation.projectId,
        threadId: conversation.threadId,
        limit: "100",
      });

      const response = await fetch(`/api/messages?${params.toString()}`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          getErrorMessage(data, "Unable to load this conversation.")
        );
      }

      const ordered = (data.messages as ApiMessage[])
        .slice()
        .reverse();

      setMessages(ordered);
    } catch (error) {
      setMessageError(
        error instanceof Error
          ? error.message
          : "Unable to load this conversation."
      );
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      void loadThread(selectedConversation);
    } else {
      setMessages([]);
      setMessageError("");
    }
  }, [selectedConversation, loadThread]);

  const handleSelect = useCallback(
    (conversation: Conversation) => {
      setSelectedKey(`${conversation.projectId}:${conversation.threadId}`);
    },
    []
  );

  const handleSend = useCallback(
    async (content: string, attachments: File[]) => {
      if (!selectedConversation) {
        throw new Error("Select a conversation before sending a message.");
      }

      const recipientId = selectedConversation.clientId;

      if (!recipientId) {
        throw new Error("The recipient for this conversation is missing.");
      }

      setSending(true);

      try {
        const formData = new FormData();

        formData.append("projectId", selectedConversation.projectId);
        formData.append("recipientId", recipientId);
        formData.append("content", content);
        formData.append("threadId", selectedConversation.threadId);

        attachments.forEach((file) => {
          formData.append("attachments", file);
        });

        const response = await fetch("/api/messages", {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            getErrorMessage(data, "Unable to send your message.")
          );
        }

        const sentMessage = data.message as ApiMessage;

        setMessages((current) => {
          if (current.some((item) => item._id === sentMessage._id)) {
            return current;
          }

          return [...current, sentMessage];
        });

        await loadConversations();
      } finally {
        setSending(false);
      }
    },
    [selectedConversation, loadConversations]
  );

  const resetFilters = useCallback(() => {
    setSelectedProject("all");
    setSelectedClient("all");
    setUnreadOnly(false);
  }, []);

  const refreshAll = useCallback(() => {
    setRefreshKey((value) => value + 1);
  }, []);

  const totalUnread = useMemo(
    () =>
      conversations.reduce(
        (total, conversation) => total + conversation.unreadCount,
        0
      ),
    [conversations]
  );

  const activeDiscussions = projectOptions.length;

  const stats = {
    conversations: conversations.length,
    unread: totalUnread,
    projects: activeDiscussions,
  };

  const hasActiveFilters =
    selectedProject !== "all" ||
    selectedClient !== "all" ||
    unreadOnly;

  return (
    <main className="mx-auto min-w-0 w-full max-w-[1800px] space-y-6 pb-10 text-[#0F172A]">
      {/* Page header */}
      <header className="relative isolate overflow-hidden rounded-[22px] bg-[#0F172A] text-white shadow-[0_14px_40px_rgba(15,23,42,0.12)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#5FB3A2]/15 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-[25%] h-64 w-64 rounded-full bg-[#5FB3A2]/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "34px 34px",
            maskImage: "linear-gradient(to left, black, transparent 75%)",
          }}
        />

        <div className="relative flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between lg:p-8">
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5 text-[10px] font-medium text-white/75">
                <MessageSquare size={12} className="text-[#5FB3A2]" />
                Workspace
                <ArrowDownRight
                  size={11}
                  className="text-white/35"
                />
                Messages
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5FB3A2]/20 bg-[#5FB3A2]/10 px-2.5 py-1.5 text-[10px] font-medium text-[#9BD4C7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                Communication hub
              </span>
            </div>

            <h1 className="text-[26px] font-semibold tracking-[-0.055em] text-white sm:text-[32px]">
              Project messages
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-6 text-white/60 sm:text-sm">
              Manage conversations, follow up with clients, and keep every
              project discussion moving forward.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-white/55">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                Secure project communication
              </span>

              <span className="hidden h-3 w-px bg-white/15 sm:block" />

              <span>
                {loadingConversations
                  ? "Syncing your inbox..."
                  : `${conversations.length} ${
                      conversations.length === 1
                        ? "conversation"
                        : "conversations"
                    } in your workspace`}
              </span>
            </div>
          </div>

          <div className="relative flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={refreshAll}
              disabled={loadingConversations}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.07] px-3.5 text-xs font-medium text-white/85 transition hover:border-white/25 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={
                  loadingConversations ? "animate-spin" : ""
                }
              />
              Refresh inbox
            </button>

            <button
              type="button"
              onClick={() => void openNewMessage()}
              className="group inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#5FB3A2] px-4 text-xs font-semibold text-[#0F172A] shadow-sm transition hover:bg-[#78C4B3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5FB3A2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
            >
              <MessageSquare size={14} />
              New message
              <ArrowRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.09] bg-white/[0.035] px-5 py-3 sm:px-7 lg:px-8">
          <p className="flex items-center gap-2 text-[10px] text-white/50">
            <ShieldCheck size={13} className="text-[#5FB3A2]" />
            Authenticated workspace
          </p>

          <p className="text-[10px] text-white/50">
            {loadingConversations
              ? "Updating conversation data"
              : `${totalUnread} unread ${
                  totalUnread === 1 ? "message" : "messages"
                }`}
          </p>
        </div>
      </header>

      {/* Overview */}
      <section aria-label="Messaging overview">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5FB3A2]">
              Inbox activity
            </p>

            <h2 className="mt-1 text-base font-semibold tracking-tight text-[#0F172A]">
              At a glance
            </h2>

            <p className="mt-1 text-[11px] text-[#667085]">
              A snapshot of your current project communication.
            </p>
          </div>

          <span className="hidden items-center gap-1.5 text-[10px] text-[#98A2B3] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
            Live overview
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3">
          {statConfig.map((stat) => {
            const Icon = stat.icon;
            const value = stats[stat.key];

            return (
              <article
                key={stat.key}
                className="group relative overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#D9E5E0] hover:shadow-[0_8px_28px_rgba(15,23,42,0.055)] sm:p-5"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-[2px] ${stat.accent}`}
                />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#667085]">
                      {stat.label}
                    </p>

                    <p className="mt-1.5 text-[10px] leading-4 text-[#98A2B3]">
                      {stat.description}
                    </p>
                  </div>

                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                  </div>
                </div>

                <div className="mt-5 flex items-end justify-between gap-3">
                  <p className="text-[30px] font-semibold leading-none tracking-[-0.06em] text-[#0F172A] tabular-nums">
                    {loadingConversations ? (
                      <span className="inline-block h-8 w-12 animate-pulse rounded-md bg-[#F4F2EE]" />
                    ) : (
                      value.toLocaleString()
                    )}
                  </p>

                  <span className="mb-0.5 text-[10px] text-[#98A2B3]">
                    {stat.key === "conversations"
                      ? "Overall"
                      : stat.key === "unread"
                        ? totalUnread > 0
                          ? "Needs attention"
                          : "All caught up"
                        : "Projects"}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Conversation workspace */}
      <section className="overflow-hidden rounded-[20px] border border-[#E9E6E0] bg-white shadow-[0_3px_16px_rgba(15,23,42,0.025)]">
        {/* Workspace heading */}
        <div className="border-b border-[#EEECE7] px-4 py-5 sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
                  <Inbox size={16} />
                </div>

                <h2 className="text-sm font-semibold tracking-tight text-[#0F172A]">
                  Project inbox
                </h2>

                {!loadingConversations && (
                  <span className="rounded-full border border-[#CFE5DC] bg-[#EAF4F1] px-2 py-0.5 text-[10px] font-semibold text-[#397B62] tabular-nums">
                    {filteredConversations.length}
                  </span>
                )}
              </div>

              <p className="mt-2 text-[11px] leading-5 text-[#667085]">
                Browse conversations and respond to project discussions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {unreadOnly && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EADBB9] bg-[#F8F2E7] px-3 py-1.5 text-[10px] font-medium text-[#8C672C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C69A4A]" />
                  Unread only
                </span>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E9E6E0] bg-white px-3 text-[10px] font-medium text-[#667085] transition hover:border-[#D9D5CD] hover:bg-[#F9F8F6] hover:text-[#0F172A]"
                >
                  <X size={12} />
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        {conversationError && (
          <div
            role="alert"
            className="mx-4 mt-4 flex flex-col gap-3 rounded-xl border border-[#EBD5D3] bg-[#FBF2F1] p-4 sm:mx-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#B65B58]">
                <AlertCircle size={16} />
              </div>

              <div>
                <p className="text-xs font-semibold text-[#8F4542]">
                  Unable to load your inbox
                </p>

                <p className="mt-1 text-[11px] leading-5 text-[#A65B57]">
                  {conversationError}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={refreshAll}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[#EBD5D3] bg-white px-3 text-[10px] font-semibold text-[#9B4E4A] transition hover:bg-[#F8EEEE] sm:self-center"
            >
              <RefreshCw size={12} />
              Try again
              <ArrowRight size={12} />
            </button>
          </div>
        )}

        {/* Two-panel layout */}
        <div className="grid min-h-[650px] grid-cols-1 lg:grid-cols-[330px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
          {/* Conversation sidebar */}
          <aside className="flex min-h-0 flex-col border-b border-[#E9E6E0] bg-[#F9F8F6] lg:min-h-[650px] lg:border-b-0 lg:border-r">
            <div className="border-b border-[#EEECE7] bg-white p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#5FB3A2]">
                    Your inbox
                  </p>

                  <h3 className="mt-1 text-sm font-semibold text-[#0F172A]">
                    Conversations
                  </h3>

                  <p className="mt-1 text-[10px] text-[#98A2B3]">
                    Browse project discussions
                  </p>
                </div>

                <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-2 text-xs font-semibold tabular-nums text-[#667085]">
                  {filteredConversations.length}
                </span>
              </div>

              <MessageFilters
                projects={projectOptions}
                clients={clientOptions}
                selectedProject={selectedProject}
                selectedClient={selectedClient}
                unreadOnly={unreadOnly}
                onProjectChange={setSelectedProject}
                onClientChange={setSelectedClient}
                onUnreadChange={setUnreadOnly}
                onReset={resetFilters}
              />
            </div>

            <div className="min-h-[280px] flex-1 bg-white lg:min-h-0">
              <ConversationList
                conversations={filteredConversations}
                selectedThreadId={selectedKey ?? undefined}
                currentUserId={currentUserId}
                loading={loadingConversations}
                onSelect={handleSelect}
                onRefresh={refreshAll}
              />
            </div>

            <div className="hidden border-t border-[#E9E6E0] bg-[#FCFBF9] px-4 py-3 lg:block">
              <p className="flex items-center gap-2 text-[10px] font-medium text-[#98A2B3]">
                <ShieldCheck size={13} className="text-[#5FB3A2]" />
                Secure project communication
              </p>
            </div>
          </aside>

          {/* Message thread */}
          <div className="flex min-h-[560px] min-w-0 flex-col bg-white lg:min-h-[650px]">
            <div className="min-h-0 flex-1">
              <MessageThread
                conversation={selectedConversation}
                messages={messages}
                currentUserId={currentUserId}
                loading={loadingMessages}
                error={messageError}
                onBack={() => setSelectedKey(null)}
                onRetry={() => {
                  if (selectedConversation) {
                    void loadThread(selectedConversation);
                  }
                }}
                onMarkRead={handleMarkRead}
              />
            </div>

            {selectedConversation && (
              <div className="border-t border-[#E9E6E0] bg-[#FCFBF9] p-3 sm:p-5">
                <div className="mx-auto w-full max-w-5xl">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
                      <Pencil size={14} />
                    </span>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        Reply to {selectedConversation.clientName}
                      </p>

                      <p className="mt-0.5 text-[10px] text-[#98A2B3]">
                        Keep your message clear and project-focused.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E9E6E0] bg-white p-2 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition focus-within:border-[#5FB3A2] focus-within:ring-4 focus-within:ring-[#5FB3A2]/10">
                    <MessageComposer
                      onSend={handleSend}
                      sending={sending}
                      disabled={loadingMessages || Boolean(messageError)}
                      placeholder={`Message ${selectedConversation.clientName}...`}
                      maxLength={5000}
                    />
                  </div>

                  {messageError && (
                    <p className="mt-2 text-[10px] text-[#A77B32]">
                      Resolve the conversation loading issue before sending
                      a reply.
                    </p>
                  )}
                </div>
              </div>
            )}

            {!selectedConversation && (
              <div className="hidden border-t border-[#EEECE7] bg-[#FCFBF9] px-5 py-4 md:block">
                <p className="text-center text-[10px] text-[#98A2B3]">
                  Select a conversation to view messages and reply.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Workspace footer */}
        <div className="flex flex-col gap-2 border-t border-[#EEECE7] bg-[#FCFBF9] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[10px] text-[#667085]">
            {loadingConversations
              ? "Loading your project conversations..."
              : `${filteredConversations.length} ${
                  filteredConversations.length === 1
                    ? "conversation"
                    : "conversations"
                } displayed`}
          </p>

          <p className="inline-flex items-center gap-1.5 text-[10px] text-[#98A2B3]">
            <ShieldCheck size={12} className="text-[#5FB3A2]" />
            Authenticated workspace
          </p>
        </div>
      </section>

      {/* New message dialog */}
      {newMessageOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !sendingNewMessage
            ) {
              setNewMessageOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-message-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-[22px] border border-[#E9E6E0] bg-white shadow-[0_24px_80px_rgba(15,23,42,0.22)]"
          >
            {/* Dialog header */}
            <div className="relative overflow-hidden border-b border-[#EEECE7] bg-[#FCFBF9] p-5 sm:p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#5FB3A2]/10 blur-3xl"
              />

              <div className="relative flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
                    <MessageSquare size={19} />
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5FB3A2]">
                      New conversation
                    </p>

                    <h2
                      id="new-message-title"
                      className="mt-1 text-lg font-semibold tracking-tight text-[#0F172A]"
                    >
                      Start a new conversation
                    </h2>

                    <p className="mt-1 max-w-sm text-xs leading-5 text-[#667085]">
                      Choose a project and its client, then write your
                      message.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close new message dialog"
                  disabled={sendingNewMessage}
                  onClick={() => setNewMessageOpen(false)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E9E6E0] bg-white text-[#98A2B3] transition hover:border-[#D9D5CD] hover:bg-[#F4F2EE] hover:text-[#0F172A] disabled:opacity-50"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Dialog content */}
            <div className="space-y-5 p-5 sm:p-6">
              {newMessageError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-[#EBD5D3] bg-[#FBF2F1] p-3.5 text-xs text-[#A65B57]"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />
                  <p className="leading-5">{newMessageError}</p>
                </div>
              )}

              {loadingComposeOptions ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
                    <RefreshCw size={18} className="animate-spin" />
                  </div>

                  <div className="text-center">
                    <p className="text-xs font-semibold text-[#0F172A]">
                      Preparing your conversation
                    </p>

                    <p className="mt-1 text-[10px] text-[#98A2B3]">
                      Loading available projects and clients...
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <label
                      htmlFor="new-message-project"
                      className="block text-[11px] font-semibold text-[#344054]"
                    >
                      Project
                    </label>

                    <select
                      id="new-message-project"
                      value={newMessageProjectId}
                      onChange={(event) => {
                        setNewMessageProjectId(event.target.value);
                        setNewMessageRecipientId("");
                        setNewMessageError("");
                      }}
                      disabled={sendingNewMessage}
                      className="h-11 w-full rounded-xl border border-[#E5E3DE] bg-white px-3 text-xs text-[#0F172A] outline-none transition hover:border-[#D9D5CD] focus:border-[#5FB3A2] focus:ring-4 focus:ring-[#5FB3A2]/10 disabled:bg-[#F9F8F6]"
                    >
                      <option value="">Choose a project</option>

                      {newMessageProjects.map((project) => (
                        <option key={project._id} value={project._id}>
                          {project.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="new-message-recipient"
                      className="block text-[11px] font-semibold text-[#344054]"
                    >
                      Client
                    </label>

                    <select
                      id="new-message-recipient"
                      value={newMessageRecipientId}
                      onChange={(event) => {
                        setNewMessageRecipientId(event.target.value);
                        setNewMessageError("");
                      }}
                      disabled={
                        !newMessageProjectId || sendingNewMessage
                      }
                      className="h-11 w-full rounded-xl border border-[#E5E3DE] bg-white px-3 text-xs text-[#0F172A] outline-none transition hover:border-[#D9D5CD] focus:border-[#5FB3A2] focus:ring-4 focus:ring-[#5FB3A2]/10 disabled:cursor-not-allowed disabled:bg-[#F9F8F6] disabled:text-[#98A2B3]"
                    >
                      <option value="">Choose a client</option>

                      {(() => {
                        const project = newMessageProjects.find(
                          (item) => item._id === newMessageProjectId
                        );

                        const recipient = newMessageRecipients.find(
                          (item) => item._id === project?.clientId
                        );

                        return recipient ? (
                          <option value={recipient._id}>
                            {recipient.name}
                            {recipient.email
                              ? ` — ${recipient.email}`
                              : ""}
                          </option>
                        ) : null;
                      })()}
                    </select>

                    <p className="text-[10px] leading-5 text-[#98A2B3]">
                      The recipient is linked to the selected project.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] font-semibold text-[#344054]">
                      Message
                    </label>

                    <div className="rounded-xl border border-[#E9E6E0] bg-white p-2 transition focus-within:border-[#5FB3A2] focus-within:ring-4 focus-within:ring-[#5FB3A2]/10">
                      <MessageComposer
                        onSend={handleSendNewMessage}
                        sending={sendingNewMessage}
                        disabled={
                          loadingComposeOptions ||
                          !newMessageProjectId ||
                          !newMessageRecipientId
                        }
                        maxLength={5000}
                        placeholder="Write your first message to the client..."
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};