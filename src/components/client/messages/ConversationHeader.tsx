
"use client";

import { MessageCircle, MoreHorizontal, Search } from "lucide-react";
import type { ConversationItem } from "./index";

interface ConversationHeaderProps {
  conversation: ConversationItem;
}

export const ConversationHeader = ({
  conversation,
}: ConversationHeaderProps) => {
  const participantName = [
    conversation.participant.fname,
    conversation.participant.lname,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E9E6E0] bg-white px-4 py-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
          <MessageCircle size={18} strokeWidth={1.7} />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-[14px] font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-[15px]">
              {conversation.projectName}
            </h2>

            <span className="hidden rounded-full bg-[#F4F2EE] px-2 py-0.5 text-[10px] font-medium text-[#667085] sm:inline-flex">
              {conversation.projectType}
            </span>
          </div>

          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-[#667085]">
            <span className="truncate">
              {conversation.taskTitle ?? "General conversation"}
            </span>

            <span className="text-[#C4C0B8]">·</span>

            <span className="truncate">
              {participantName || "Project participant"}
            </span>

            <span className="hidden text-[#C4C0B8] sm:inline">·</span>

            <span className="hidden font-medium text-[#397B62] sm:inline">
              {conversation.participantRole}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label="Search conversation"
          title="Search conversation"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#667085] transition-colors hover:bg-[#F4F2EE] hover:text-[#0F172A]"
        >
          <Search size={17} strokeWidth={1.7} />
        </button>

        <button
          type="button"
          aria-label="Conversation options"
          title="Conversation options"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#667085] transition-colors hover:bg-[#F4F2EE] hover:text-[#0F172A]"
        >
          <MoreHorizontal size={19} strokeWidth={1.7} />
        </button>
      </div>
    </header>
  );
};
