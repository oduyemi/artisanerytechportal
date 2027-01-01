
"use client";

import { MessageSquare, Search, Inbox } from "lucide-react";
import { useMemo, useState } from "react";
import type { ApiMessage, ConversationItem } from "./index";
import { StartMessaging } from "./StartMessaging";

interface ConversationListProps {
  conversations: ConversationItem[];
  selectedConversationId: string | null;
  onSelect: (conversation: ConversationItem) => void;
  onMessageStarted?: (message: ApiMessage) => void;
}

export const ConversationList = ({
  conversations,
  selectedConversationId,
  onSelect,
  onMessageStarted,
}: ConversationListProps) => {
  const [search, setSearch] = useState("");

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return conversations;

    return conversations.filter((conversation) => {
      const participant = [
        conversation.participant.fname ?? "",
        conversation.participant.lname ?? "",
      ].join(" ");

      return [
        conversation.projectName,
        conversation.projectType,
        conversation.taskTitle,
        participant,
        conversation.lastMessage,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(query)
        );
    });
  }, [conversations, search]);

  const grouped = useMemo(() => {
    return filteredConversations.reduce<
      Record<string, ConversationItem[]>
    >((groups, conversation) => {
      const key = conversation.projectId;

      if (!groups[key]) groups[key] = [];

      groups[key].push(conversation);

      return groups;
    }, {});
  }, [filteredConversations]);

  const unreadCount = conversations.filter(
    (conversation) => conversation.unread
  ).length;

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[#E9E6E0] bg-white md:w-[290px] md:border-b-0 md:border-r">
      {/* Sidebar heading */}
      <div className="shrink-0 border-b border-[#E9E6E0] px-4 py-5 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-[#0F172A]">
                Messages
              </h2>

              {unreadCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EAF4F1] px-1.5 text-[10px] font-semibold text-[#397B62]">
                  {unreadCount}
                </span>
              )}
            </div>

            <p className="mt-1 text-[11px] text-[#98A2B3]">
              Your project conversations
            </p>
          </div>

          <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#F4F2EE] px-2 text-[11px] font-semibold text-[#667085]">
            {conversations.length}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-3 transition-colors focus-within:border-[#5FB3A2] focus-within:bg-white">
            <Search
              className="h-4 w-4 shrink-0 text-[#98A2B3]"
              strokeWidth={1.7}
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search conversations..."
              className="min-w-0 flex-1 bg-transparent text-[12px] text-[#0F172A] outline-none placeholder:text-[#98A2B3]"
            />
          </div>

          <StartMessaging
            compact
            onStarted={onMessageStarted}
          />
        </div>
      </div>

      {/* Conversation list */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F1]">
              {search ? (
                <Search
                  className="h-5 w-5 text-[#397B62]"
                  strokeWidth={1.7}
                />
              ) : (
                <Inbox
                  className="h-5 w-5 text-[#397B62]"
                  strokeWidth={1.7}
                />
              )}
            </div>

            <p className="mt-4 text-[13px] font-semibold text-[#0F172A]">
              {search
                ? "No conversations found"
                : "No conversations yet"}
            </p>

            <p className="mt-1 max-w-[190px] text-[11px] leading-relaxed text-[#98A2B3]">
              {search
                ? "Try another search term."
                : "Start a conversation with your project team to get things moving."}
            </p>

            {!search && (
              <div className="mt-5">
                <StartMessaging onStarted={onMessageStarted} />
              </div>
            )}
          </div>
        ) : (
          Object.entries(grouped).map(
            ([projectId, projectConversations]) => (
              <div key={projectId} className="mb-5 last:mb-0">
                <div className="px-3 pb-2 pt-1">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[0.1em] text-[#98A2B3]">
                    {projectConversations[0].projectName}
                  </p>
                </div>

                <div className="space-y-1">
                  {projectConversations.map((conversation) => {
                    const active =
                      conversation.id === selectedConversationId;

                    return (
                      <button
                        key={conversation.id}
                        type="button"
                        onClick={() => onSelect(conversation)}
                        className={[
                          "group relative w-full rounded-xl px-3 py-3 text-left transition-all duration-200",
                          active
                            ? "bg-[#EAF4F1]"
                            : "hover:bg-[#F9F8F6]",
                        ].join(" ")}
                      >
                        {active && (
                          <span className="absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-[#5FB3A2]" />
                        )}

                        <div className="flex items-start gap-3">
                          <div
                            className={[
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[11px] font-semibold transition-colors",
                              active
                                ? "bg-[#0F172A] text-white"
                                : "bg-[#F4F2EE] text-[#667085] group-hover:bg-[#EAF4F1] group-hover:text-[#397B62]",
                            ].join(" ")}
                          >
                            {conversation.participantInitials}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={[
                                  "truncate text-[12px] font-semibold",
                                  active
                                    ? "text-[#0F172A]"
                                    : "text-[#344054]",
                                ].join(" ")}
                              >
                                {conversation.participant.fname ?? "User"}{" "}
                                {conversation.participant.lname ?? ""}
                              </p>

                              {conversation.unread && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-[#5FB3A2]" />
                              )}
                            </div>

                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#98A2B3]">
                              {conversation.lastMessage || "No messages yet"}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          )
        )}
      </div>

      {/* Sidebar footer */}
      <div className="hidden shrink-0 border-t border-[#E9E6E0] px-5 py-3 md:block">
        <div className="flex items-center gap-2">
          <MessageSquare
            size={14}
            className="text-[#5FB3A2]"
            strokeWidth={1.8}
          />
          <p className="text-[10px] text-[#98A2B3]">
            Conversations are organised by project.
          </p>
        </div>
      </div>
    </aside>
  );
};
