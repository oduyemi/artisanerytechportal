
"use client";

import { AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { TaskRow } from "./Row";
import type { ClientTask, TaskStatus } from "./index";

interface TaskListProps {
  tasks: ClientTask[];
  updatingTaskId: string | null;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export const TaskList = ({
  tasks,
  updatingTaskId,
  onStatusChange,
}: TaskListProps) => {
  if (!tasks.length) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center px-6 py-12 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#4C9F8E]">
          <CheckCircle2 size={25} strokeWidth={1.7} />
        </div>

        <h3 className="mt-4 text-sm font-semibold text-[#0F172A]">
          No tasks found
        </h3>

        <p className="mt-1.5 max-w-xs text-xs leading-5 text-[#667085]">
          There are no tasks in this category right now.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-[#F0EDE8]">
      <AnimatePresence initial={false}>
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            updating={updatingTaskId === task.id}
            onStatusChange={onStatusChange}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
