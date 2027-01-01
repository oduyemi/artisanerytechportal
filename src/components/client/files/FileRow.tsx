
"use client";

import { useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  formatFileDate,
  formatFileSize,
  getCategoryLabel,
  getFileIcon,
  getApiError,
  type ClientFile,
} from "./data";

interface FileRowProps {
  file: ClientFile;
  onChanged: () => void;
  onError: (message: string) => void;
}

export const FileRow = ({ file, onChanged, onError }: FileRowProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const Icon = getFileIcon(file);

  async function updateFile(changes: Record<string, string | number>) {
    setBusy(true);
    setMenuOpen(false);

    try {
      const response = await fetch(`/api/files/${file.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getApiError(payload, "Unable to update this file."));
      }

      onChanged();
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Unable to update this file."
      );
    } finally {
      setBusy(false);
    }
  }

  async function renameFile() {
    const nextName = window.prompt("Enter a new file name:", file.name);
    if (nextName === null) return;

    const name = nextName.trim();

    if (!name || name === file.name) return;

    if (name.length > 180) {
      onError("The file name must be 180 characters or fewer.");
      return;
    }

    await updateFile({ name });
  }

  async function editDescription() {
    const nextDescription = window.prompt(
      "Edit file description:",
      file.description
    );

    if (nextDescription === null) return;

    if (nextDescription.length > 2000) {
      onError("The description must be 2,000 characters or fewer.");
      return;
    }

    await updateFile({ description: nextDescription });
  }

  async function deleteFile() {
    const confirmed = window.confirm(
      `Delete "${file.name}"? This action cannot be undone.`
    );

    if (!confirmed) {
      setMenuOpen(false);
      return;
    }

    setBusy(true);
    setMenuOpen(false);

    try {
      const response = await fetch(`/api/files/${file.id}`, {
        method: "DELETE",
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getApiError(payload, "Unable to delete this file."));
      }

      onChanged();
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Unable to delete this file."
      );
    } finally {
      setBusy(false);
    }
  }

  const categoryTone =
    file.category === "image"
      ? "bg-[#EEF3F6] text-[#587F9B]"
      : file.category === "brand-asset"
        ? "bg-[#EAF4F1] text-[#397B62]"
        : "bg-[#F8F2E7] text-[#A77B32]";

  return (
    <div className="group relative flex items-center gap-3.5 border-b border-[#F0EEE9] px-4 py-4 transition-colors last:border-b-0 hover:bg-[#FAF9F6] sm:gap-4 sm:px-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9E6E0] bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition group-hover:border-[#D8E8E3] group-hover:bg-[#F5FAF8]">
        <Icon className="h-[19px] w-[19px]" strokeWidth={1.7} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p
            className="max-w-full truncate text-sm font-semibold tracking-[-0.015em] text-[#0F172A]"
            title={file.name}
          >
            {file.name}
          </p>

          <span className="hidden rounded-md bg-[#F4F2EE] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#667085] sm:inline-flex">
            {file.extension || "FILE"}
          </span>
        </div>

        <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#98A2B3]">
          <span>{formatFileSize(file.size)}</span>

          {file.category === "brand-asset" && file.assetType && (
            <>
              <span className="text-[#D0CCC4]">·</span>
              <span className="capitalize">{file.assetType}</span>
            </>
          )}

          {file.description && (
            <>
              <span className="text-[#D0CCC4]">·</span>
              <span className="max-w-[220px] truncate text-[#667085]">
                {file.description}
              </span>
            </>
          )}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 sm:hidden">
          <span
            className={`inline-flex items-center rounded-full px-2 py-1 text-[10px] font-semibold ${categoryTone}`}
          >
            {getCategoryLabel(file.category)}
          </span>
          <span className="text-[10px] text-[#98A2B3]">
            {formatFileDate(file.createdAt)}
          </span>
        </div>
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold ${categoryTone}`}
        >
          {getCategoryLabel(file.category)}
        </span>
        <p className="mt-2 text-xs text-[#98A2B3]">
          {formatFileDate(file.createdAt)}
        </p>
      </div>

      {file.url && (
        <a
          href={file.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${file.name}`}
          title="Open file"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#98A2B3] transition hover:bg-[#EAF4F1] hover:text-[#397B62]"
        >
          <ExternalLink className="h-4 w-4" strokeWidth={1.8} />
        </a>
      )}

      <div className="relative shrink-0">
        <button
          type="button"
          disabled={busy}
          aria-label={`More options for ${file.name}`}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-[#98A2B3] transition hover:bg-[#F4F2EE] hover:text-[#0F172A] disabled:opacity-50"
        >
          {busy ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E9E6E0] border-t-[#5FB3A2]" />
          ) : (
            <MoreHorizontal className="h-[18px] w-[18px]" />
          )}
        </button>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close file options"
              className="fixed inset-0 z-10 cursor-default"
              onClick={() => setMenuOpen(false)}
            />

            <div className="absolute right-0 top-full z-20 mt-2 w-[205px] overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-1.5 shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
              {file.url && (
                <a
                  href={file.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#475467] transition hover:bg-[#F8F7F4] hover:text-[#0F172A]"
                >
                  <Download className="h-4 w-4 text-[#667085]" />
                  Open / download
                </a>
              )}

              <button
                type="button"
                onClick={renameFile}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#475467] transition hover:bg-[#F8F7F4] hover:text-[#0F172A]"
              >
                <Pencil className="h-4 w-4 text-[#667085]" />
                Rename file
              </button>

              <button
                type="button"
                onClick={editDescription}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#475467] transition hover:bg-[#F8F7F4] hover:text-[#0F172A]"
              >
                <Check className="h-4 w-4 text-[#667085]" />
                Edit description
              </button>

              <div className="my-1.5 border-t border-[#F0EEE9]" />

              <button
                type="button"
                onClick={deleteFile}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-[#B65B58] transition hover:bg-[#F8EEEE]"
              >
                <Trash2 className="h-4 w-4" />
                Delete file
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
