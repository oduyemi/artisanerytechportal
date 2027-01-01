
"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  Check,
  ChevronDown,
  ChevronRight,
  CloudUpload,
  File,
  FileImage,
  FileText,
  FolderOpen,
  HardDrive,
  Layers3,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { FileRow } from "./FileRow";
import {
  filters,
  formatFileSize,
  getApiError,
  getCategoryLabel,
  matchesFilter,
  normalizeFile,
  normalizeProject,
  type ApiFileCategory,
  type BrandAssetType,
  type ClientFile,
  type FileFilter,
  type ProjectOption,
} from "./data";

const UPLOAD_LIMITS: Record<ApiFileCategory, number> = {
  image: 100,
  "brand-asset": 15,
  deliverable: 10,
};

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const ACCEPTED_FILES: Record<ApiFileCategory, string> = {
  image: ".jpg,.jpeg,.png,.webp,.gif,.avif",
  "brand-asset": ".svg,.ico,.png,.jpg,.jpeg",
  deliverable:
    ".pdf,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json,.psd,.ai,.fig,.sketch,.mp4,.mov",
};

const CATEGORY_META: Record<
  ApiFileCategory,
  {
    title: string;
    description: string;
    icon: typeof File;
    color: string;
    softColor: string;
  }
> = {
  image: {
    title: "Client uploads",
    description: "Images and visual references",
    icon: FileImage,
    color: "text-[#587F9B]",
    softColor: "bg-[#EEF3F6]",
  },
  "brand-asset": {
    title: "Brand assets",
    description: "Logos, icons and brand files",
    icon: Layers3,
    color: "text-[#397B62]",
    softColor: "bg-[#EDF5F0]",
  },
  deliverable: {
    title: "Deliverables",
    description: "Documents and final project files",
    icon: FileText,
    color: "text-[#A77B32]",
    softColor: "bg-[#F8F2E7]",
  },
};

function extractArray(payload: unknown, key: string): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  const object = payload as Record<string, unknown>;

  if (Array.isArray(object[key])) return object[key] as unknown[];
  if (Array.isArray(object.data)) return object.data as unknown[];

  return [];
}

export const ClientFiles = () => {
  const [filter, setFilter] = useState<FileFilter>("All Files");
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [files, setFiles] = useState<ClientFile[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [filesLoading, setFilesLoading] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadCategory, setUploadCategory] =
    useState<ApiFileCategory>("image");
  const [assetType, setAssetType] = useState<BrandAssetType>("logo");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [totalFiles, setTotalFiles] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectMenuRef = useRef<HTMLDivElement>(null);

  const selectedProject = useMemo(
    () => projects.find((project) => project._id === selectedProjectId),
    [projects, selectedProjectId]
  );

  const filteredProjects = useMemo(() => {
    const query = projectSearch.trim().toLowerCase();
    if (!query) return projects;

    return projects.filter((project) =>
      project.title.toLowerCase().includes(query)
    );
  }, [projects, projectSearch]);

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/projects", {
        method: "GET",
        cache: "no-store",
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(getApiError(payload, "Unable to load your projects."));
      }

      const projectList = extractArray(payload, "projects")
        .map(normalizeProject)
        .filter((project): project is ProjectOption => project !== null);

      setProjects(projectList);

      setSelectedProjectId((current) => {
        if (
          current &&
          projectList.some((project) => project._id === current)
        ) {
          return current;
        }

        if (typeof window !== "undefined") {
          const requestedId = new URLSearchParams(
            window.location.search
          ).get("project");

          if (
            requestedId &&
            projectList.some((project) => project._id === requestedId)
          ) {
            return requestedId;
          }
        }

        return projectList[0]?._id ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your projects."
      );
      setProjects([]);
      setSelectedProjectId("");
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const loadFiles = useCallback(async () => {
    if (!selectedProjectId) {
      setFiles([]);
      setTotalFiles(0);
      setFilesLoading(false);
      return;
    }

    setFilesLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        projectId: selectedProjectId,
        page: "1",
        limit: "100",
      });

      const response = await fetch(`/api/files?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getApiError(payload, "Unable to load project files.")
        );
      }

      const fileList = extractArray(payload, "files")
        .map(normalizeFile)
        .filter((file): file is ClientFile => file !== null);

      setFiles(fileList);

      const responseObject =
        payload && typeof payload === "object"
          ? (payload as Record<string, unknown>)
          : null;

      const pagination =
        responseObject?.pagination &&
        typeof responseObject.pagination === "object"
          ? (responseObject.pagination as Record<string, unknown>)
          : null;

      setTotalFiles(
        typeof pagination?.total === "number"
          ? pagination.total
          : fileList.length
      );
    } catch (err) {
      setFiles([]);
      setTotalFiles(0);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load project files."
      );
    } finally {
      setFilesLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        projectMenuRef.current &&
        !projectMenuRef.current.contains(event.target as Node)
      ) {
        setProjectOpen(false);
        setProjectSearch("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    if (!uploadOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !uploading) {
        closeUploadDialog();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [uploadOpen, uploading]);

  const filteredFiles = useMemo(
    () => files.filter((file) => matchesFilter(file, filter)),
    [files, filter]
  );

  const imageFiles = useMemo(
    () => filteredFiles.filter((file) => file.category === "image"),
    [filteredFiles]
  );

  const brandFiles = useMemo(
    () => filteredFiles.filter((file) => file.category === "brand-asset"),
    [filteredFiles]
  );

  const deliverableFiles = useMemo(
    () => filteredFiles.filter((file) => file.category === "deliverable"),
    [filteredFiles]
  );

  const categoryCounts = useMemo(
    () => ({
      "All Files": files.length,
      "Client Uploads": files.filter((file) => file.category === "image")
        .length,
      "Brand Assets": files.filter((file) => file.category === "brand-asset")
        .length,
      Deliverables: files.filter((file) => file.category === "deliverable")
        .length,
    }),
    [files]
  );

  const storageUsed = useMemo(
    () => files.reduce((sum, file) => sum + (file.size || 0), 0),
    [files]
  );

  function resetUploadForm() {
    setUploadCategory("image");
    setAssetType("logo");
    setDescription("");
    setSelectedFile(null);
    setIsDragging(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openUploadDialog() {
    if (!selectedProjectId) {
      setError("Select a project before uploading a file.");
      return;
    }

    setError("");
    setNotice("");
    resetUploadForm();
    setUploadOpen(true);
  }

  function closeUploadDialog() {
    if (uploading) return;

    setUploadOpen(false);
    resetUploadForm();
  }

  function validateAndSelectFile(file: File | null) {
    if (!file) return;

    setError("");

    if (file.size === 0) {
      setSelectedFile(null);
      setError("The selected file is empty.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      setError("Files must be 25 MB or smaller.");
      return;
    }

    const extension = `.${file.name.split(".").pop()?.toLowerCase()}`;
    const allowedExtensions = ACCEPTED_FILES[uploadCategory]
      .split(",")
      .map((item) => item.trim().toLowerCase());

    if (!allowedExtensions.includes(extension)) {
      setSelectedFile(null);
      setError(
        `This file type is not supported for ${getCategoryLabel(uploadCategory).toLowerCase()}.`
      );

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setSelectedFile(file);
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedProjectId) {
      setError("Select a project before uploading a file.");
      return;
    }

    if (!selectedFile) {
      setError("Choose a file to upload.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Files must be 25 MB or smaller.");
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    const currentCategoryCount = files.filter(
      (file) => file.category === uploadCategory
    ).length;

    if (currentCategoryCount >= UPLOAD_LIMITS[uploadCategory]) {
      setError(
        `This project has reached the limit of ${UPLOAD_LIMITS[uploadCategory]} ${getCategoryLabel(uploadCategory).toLowerCase()}.`
      );
      return;
    }

    setUploading(true);
    setError("");
    setNotice("");

    try {
      const formData = new FormData();

      formData.append("projectId", selectedProjectId);
      formData.append("file", selectedFile);
      formData.append("category", uploadCategory);

      if (uploadCategory === "brand-asset") {
        formData.append("assetType", assetType);
      }

      if (description.trim()) {
        formData.append("description", description.trim());
      }

      const response = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          getApiError(payload, "The file could not be uploaded.")
        );
      }

      setUploadOpen(false);
      resetUploadForm();

      setFilter(
        uploadCategory === "image"
          ? "Client Uploads"
          : uploadCategory === "brand-asset"
            ? "Brand Assets"
            : "Deliverables"
      );

      setNotice("Your file has been uploaded successfully.");
      await loadFiles();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The file could not be uploaded."
      );
    } finally {
      setUploading(false);
    }
  }

  function handleFileChanged() {
    setError("");
    setNotice("");
    void loadFiles();
  }

  function handleFileError(message: string) {
    setNotice("");
    setError(message);
  }

  const loading = projectsLoading || filesLoading;

  return (
    <div className="min-h-full bg-[#F8F7F4] text-[#0F172A]">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-9 lg:py-10">
        {/* Page hero */}
        <header className="relative isolate overflow-hidden rounded-[24px] bg-[#0F172A] px-5 py-7 text-white shadow-[0_12px_32px_rgba(15,23,42,0.09)] sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border border-white/[0.07]" />
          <div className="pointer-events-none absolute -right-4 -top-20 h-56 w-56 rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute right-20 top-10 h-48 w-48 rounded-full bg-[#5FB3A2]/10 blur-[75px]" />

          <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/75">
                <FolderOpen className="h-3.5 w-3.5 text-[#76C6B3]" />
                Workspace
                <ChevronRight className="h-3 w-3 text-white/35" />
                <span className="text-white">Files</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <h1 className="text-[30px] font-semibold tracking-[-0.045em] sm:text-[38px] lg:text-[42px]">
                  Project files<span className="text-[#76C6B3]">.</span>
                </h1>

                <span className="inline-flex h-7 items-center rounded-full border border-[#5FB3A2]/25 bg-[#5FB3A2]/10 px-3 text-xs font-semibold tabular-nums text-[#A9DED2]">
                  {totalFiles ?? files.length} files
                </span>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/60 sm:text-[15px]">
                Everything your project needs, thoughtfully organized.
                Access shared documents, creative assets and final
                deliverables in one place.
              </p>

              {selectedProject && (
                <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-white/75">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#76C6B3]" />
                  <span className="shrink-0 text-white/45">Viewing</span>
                  <span className="truncate font-medium text-white">
                    {selectedProject.title}
                  </span>
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setNotice("");
                  void loadProjects();
                  void loadFiles();
                }}
                disabled={loading}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 text-xs font-semibold text-white/80 transition hover:border-white/25 hover:bg-white/[0.12] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>

              <button
                type="button"
                onClick={openUploadDialog}
                disabled={!selectedProjectId || projectsLoading}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#5FB3A2] px-4 text-xs font-bold text-[#0F172A] shadow-[0_4px_14px_rgba(95,179,162,0.2)] transition hover:bg-[#76C6B3] hover:shadow-[0_6px_18px_rgba(95,179,162,0.25)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Upload files
              </button>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] via-[#76C6B3] to-transparent" />
        </header>

        {/* Feedback */}
        {error && (
          <FeedbackBanner
            type="error"
            message={error}
            onDismiss={() => setError("")}
          />
        )}

        {notice && !error && (
          <FeedbackBanner
            type="success"
            message={notice}
            onDismiss={() => setNotice("")}
          />
        )}

        {/* Workspace overview */}
        <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <SummaryCard
            icon={FolderOpen}
            label="Total files"
            value={totalFiles ?? files.length}
            detail="In this project workspace"
            iconClass="bg-[#EAF4F1] text-[#397B62]"
            accent="bg-[#5FB3A2]"
          />

          <SummaryCard
            icon={Layers3}
            label="File categories"
            value={Object.values(categoryCounts).slice(1).filter(Boolean).length}
            detail="Images, brand assets and deliverables"
            iconClass="bg-[#EEF3F6] text-[#587F9B]"
            accent="bg-[#8BAFC4]"
          />

          <SummaryCard
            icon={HardDrive}
            label="Storage overview"
            value={formatFileSize(storageUsed)}
            detail="Combined size of loaded files"
            iconClass="bg-[#F8F2E7] text-[#A77B32]"
            accent="bg-[#D9B875]"
          />
        </section>

        {/* Project selector */}
        <section className="portal-card mt-6 overflow-visible rounded-[18px] shadow-[0_3px_12px_rgba(15,23,42,0.025)]">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
                <FolderOpen className="h-5 w-5" />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#98A2B3]">
                  Current project
                </p>

                <p className="mt-1 truncate text-base font-semibold tracking-[-0.025em] text-[#0F172A] sm:text-lg">
                  {projectsLoading
                    ? "Loading your projects..."
                    : selectedProject?.title ?? "No project selected"}
                </p>

                <p className="mt-1 text-xs text-[#98A2B3]">
                  {selectedProject?.status
                    ? `Project status · ${selectedProject.status}`
                    : projects.length
                      ? "Choose a project to view its files"
                      : "Your available projects will appear here"}
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-auto" ref={projectMenuRef}>
              <button
                type="button"
                disabled={projectsLoading || projects.length === 0}
                aria-expanded={projectOpen}
                aria-haspopup="listbox"
                onClick={() => {
                  setProjectOpen((value) => !value);
                  setProjectSearch("");
                }}
                className="flex h-11 w-full items-center justify-between gap-4 rounded-xl border border-[#E9E6E0] bg-white px-4 text-sm font-semibold text-[#344054] transition hover:border-[#B8D8D0] hover:bg-[#FAFCFB] disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[210px]"
              >
                <span className="truncate">
                  {projects.length > 1 ? "Switch project" : "Project options"}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#98A2B3] transition-transform ${
                    projectOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {projectOpen && (
                <div
                  role="listbox"
                  aria-label="Choose a project"
                  className="absolute right-0 top-[calc(100%+8px)] z-40 w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#E9E6E0] bg-white p-2 shadow-[0_16px_48px_rgba(15,23,42,0.14)]"
                >
                  {projects.length > 4 && (
                    <div className="relative mb-2">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#98A2B3]" />
                      <input
                        value={projectSearch}
                        onChange={(event) =>
                          setProjectSearch(event.target.value)
                        }
                        placeholder="Search projects..."
                        className="h-10 w-full rounded-xl border border-[#E9E6E0] bg-[#F8F7F4] pl-9 pr-3 text-sm text-[#344054] outline-none transition placeholder:text-[#98A2B3] focus:border-[#5FB3A2] focus:bg-white focus:ring-4 focus:ring-[#EAF4F1]"
                      />
                    </div>
                  )}

                  <div className="max-h-[280px] overflow-y-auto">
                    {filteredProjects.map((project) => {
                      const isSelected = selectedProjectId === project._id;

                      return (
                        <button
                          key={project._id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSelectedProjectId(project._id);
                            setProjectOpen(false);
                            setProjectSearch("");
                            setError("");
                            setNotice("");
                            setFilter("All Files");
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                            isSelected
                              ? "bg-[#EAF4F1]"
                              : "hover:bg-[#F8F7F4]"
                          }`}
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isSelected
                                ? "bg-white text-[#397B62]"
                                : "bg-[#F4F2EE] text-[#667085]"
                            }`}
                          >
                            <FolderOpen className="h-4 w-4" />
                          </div>

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-[#0F172A]">
                              {project.title}
                            </span>
                            {project.status && (
                              <span className="mt-1 block text-xs text-[#98A2B3]">
                                {project.status}
                              </span>
                            )}
                          </span>

                          {isSelected && (
                            <Check className="h-4 w-4 shrink-0 text-[#397B62]" />
                          )}
                        </button>
                      );
                    })}

                    {filteredProjects.length === 0 && (
                      <p className="px-3 py-6 text-center text-sm text-[#98A2B3]">
                        No projects match your search.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* File filters */}
        <section className="mt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#667085]">
                  Project library
                </p>
              </div>
              <h2 className="mt-2 text-xl font-semibold tracking-[-0.035em] text-[#0F172A] sm:text-[22px]">
                Your files
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                Browse everything shared in your workspace.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter project files"
              className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 pb-1 sm:mx-0 sm:pb-0"
            >
              {filters.map((item) => {
                const active = filter === item;

                return (
                  <button
                    key={item}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(item)}
                    className={`relative flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:px-3.5 ${
                      active
                        ? "bg-[#0F172A] text-white shadow-[0_3px_10px_rgba(15,23,42,0.12)]"
                        : "bg-white text-[#667085] hover:bg-[#F4F2EE] hover:text-[#0F172A]"
                    }`}
                  >
                    {item}
                    <span
                      className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        active
                          ? "bg-white/15 text-[#BDE5DB]"
                          : "bg-[#F4F2EE] text-[#667085]"
                      }`}
                    >
                      {categoryCounts[item]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* File content */}
        <div className="mt-6 space-y-8">
          {filesLoading && files.length === 0 ? (
            <LoadingState />
          ) : !projectsLoading && projects.length === 0 ? (
            <NoProjectsState />
          ) : (
            <>
              {imageFiles.length > 0 && (
                <FileSection
                  title="Client uploads"
                  description={CATEGORY_META.image.description}
                  icon={FileImage}
                  files={imageFiles}
                  onChanged={handleFileChanged}
                  onError={handleFileError}
                />
              )}

              {brandFiles.length > 0 && (
                <FileSection
                  title="Brand assets"
                  description={CATEGORY_META["brand-asset"].description}
                  icon={Layers3}
                  files={brandFiles}
                  onChanged={handleFileChanged}
                  onError={handleFileError}
                />
              )}

              {deliverableFiles.length > 0 && (
                <FileSection
                  title="Deliverables"
                  description={CATEGORY_META.deliverable.description}
                  icon={FileText}
                  files={deliverableFiles}
                  onChanged={handleFileChanged}
                  onError={handleFileError}
                />
              )}

              {!filesLoading && filteredFiles.length === 0 && (
                <EmptyState
                  hasFiles={files.length > 0}
                  onUpload={openUploadDialog}
                />
              )}

              {filesLoading && files.length > 0 && (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E9E6E0] bg-white py-4 text-sm text-[#667085]">
                  <LoaderCircle className="h-4 w-4 animate-spin text-[#5FB3A2]" />
                  Refreshing your files...
                </div>
              )}
            </>
          )}
        </div>

        {/* Upload dialog */}
        {uploadOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F172A]/65 p-3 backdrop-blur-[4px] sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeUploadDialog();
              }
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="upload-dialog-title"
              className="my-auto w-full max-w-[560px] overflow-hidden rounded-[22px] border border-white/70 bg-white shadow-[0_28px_100px_rgba(12,25,46,0.3)]"
            >
              <div className="relative isolate overflow-hidden bg-[#0F172A] px-5 py-6 text-white sm:px-7 sm:py-7">
                <div className="pointer-events-none absolute -right-8 -top-14 h-40 w-40 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute -right-1 -top-5 h-28 w-28 rounded-full border border-white/10" />
                <div className="pointer-events-none absolute right-16 top-5 h-24 w-24 rounded-full bg-[#5FB3A2]/15 blur-3xl" />

                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#A9DED2]">
                      <CloudUpload className="h-5 w-5" />
                    </div>

                    <div>
                      <h2
                        id="upload-dialog-title"
                        className="text-xl font-semibold tracking-[-0.035em]"
                      >
                        Upload a file
                      </h2>

                      <p className="mt-1.5 max-w-[330px] text-sm leading-5 text-white/65">
                        Add something new to{" "}
                        <span className="font-semibold text-white">
                          {selectedProject?.title ?? "your project"}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={closeUploadDialog}
                    aria-label="Close upload dialog"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white/65 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] to-transparent" />
              </div>

              <form onSubmit={handleUpload} className="space-y-5 p-5 sm:p-7">
                <div>
                  <label
                    htmlFor="upload-category"
                    className="mb-2 block text-sm font-semibold text-[#0F172A]"
                  >
                    Where should this file go?
                  </label>

                  <select
                    id="upload-category"
                    value={uploadCategory}
                    disabled={uploading}
                    onChange={(event) => {
                      const category = event.target.value as ApiFileCategory;

                      setUploadCategory(category);
                      setSelectedFile(null);
                      setError("");

                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="portal-input h-11 px-3.5 text-sm disabled:opacity-60"
                  >
                    <option value="image">Client uploads — images</option>
                    <option value="brand-asset">
                      Brand assets — logos and icons
                    </option>
                    <option value="deliverable">
                      Deliverables — documents and files
                    </option>
                  </select>

                  <p className="mt-2 flex items-center gap-1.5 text-xs text-[#98A2B3]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#5FB3A2]" />
                    Up to {UPLOAD_LIMITS[uploadCategory]} files in this
                    category per project.
                  </p>
                </div>

                {uploadCategory === "brand-asset" && (
                  <div>
                    <label
                      htmlFor="upload-asset-type"
                      className="mb-2 block text-sm font-semibold text-[#0F172A]"
                    >
                      Brand asset type
                    </label>

                    <select
                      id="upload-asset-type"
                      value={assetType}
                      disabled={uploading}
                      onChange={(event) =>
                        setAssetType(event.target.value as BrandAssetType)
                      }
                      className="portal-input h-11 px-3.5 text-sm disabled:opacity-60"
                    >
                      <option value="logo">Logo</option>
                      <option value="icon">Icon</option>
                      <option value="favicon">Favicon</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="upload-description"
                    className="mb-2 block text-sm font-semibold text-[#0F172A]"
                  >
                    Description{" "}
                    <span className="font-normal text-[#98A2B3]">
                      (optional)
                    </span>
                  </label>

                  <textarea
                    id="upload-description"
                    value={description}
                    disabled={uploading}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={2000}
                    rows={3}
                    placeholder="Add context to help your project team understand this file..."
                    className="portal-input min-h-[96px] resize-y px-3.5 py-3 text-sm leading-6 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="upload-file"
                    className="mb-2 block text-sm font-semibold text-[#0F172A]"
                  >
                    Select your file
                  </label>

                  <div
                    onDragOver={(event) => {
                      event.preventDefault();
                      if (!uploading) setIsDragging(true);
                    }}
                    onDragLeave={(event) => {
                      if (
                        !event.currentTarget.contains(
                          event.relatedTarget as Node
                        )
                      ) {
                        setIsDragging(false);
                      }
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      setIsDragging(false);

                      if (!uploading) {
                        validateAndSelectFile(
                          event.dataTransfer.files?.[0] ?? null
                        );
                      }
                    }}
                    className={`rounded-2xl border-2 border-dashed p-4 transition sm:p-5 ${
                      isDragging
                        ? "border-[#5FB3A2] bg-[#EAF4F1]"
                        : selectedFile
                          ? "border-[#B8D8C7] bg-[#F5FAF7]"
                          : "border-[#E1DED7] bg-[#FAF9F6] hover:border-[#B8D8D0] hover:bg-[#F7FAF8]"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      id="upload-file"
                      type="file"
                      required
                      disabled={uploading}
                      accept={ACCEPTED_FILES[uploadCategory]}
                      onChange={(event) => {
                        validateAndSelectFile(
                          event.target.files?.[0] ?? null
                        );
                      }}
                      className="sr-only"
                    />

                    {selectedFile ? (
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#397B62] shadow-sm">
                          <FileText className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {selectedFile.name}
                          </p>
                          <p className="mt-1 text-xs text-[#667085]">
                            {formatFileSize(selectedFile.size)} · Ready to
                            upload
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={uploading}
                          onClick={() => {
                            setSelectedFile(null);
                            if (fileInputRef.current) {
                              fileInputRef.current.value = "";
                            }
                          }}
                          aria-label="Remove selected file"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#98A2B3] transition hover:bg-white hover:text-[#0F172A]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
                          <Upload className="h-5 w-5" />
                        </div>

                        <p className="mt-3 text-sm font-semibold text-[#0F172A]">
                          Drop your file here
                        </p>

                        <p className="mt-1 text-xs text-[#98A2B3]">
                          or choose a file from your device
                        </p>

                        <label
                          htmlFor="upload-file"
                          className={`mt-4 inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#E9E6E0] bg-white px-4 text-xs font-semibold text-[#344054] shadow-sm transition hover:border-[#B8D8D0] hover:bg-[#F8FCFA] ${
                            uploading ? "pointer-events-none opacity-50" : ""
                          }`}
                        >
                          Browse files
                        </label>
                      </div>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs leading-5 text-[#98A2B3]">
                    Maximum size: 25 MB.{" "}
                    {uploadCategory === "image"
                      ? "Supported: JPG, PNG, WebP, GIF and AVIF."
                      : uploadCategory === "brand-asset"
                        ? "Supported: SVG, ICO, PNG, JPG and JPEG."
                        : "Supported: PDF, Office documents, ZIP, CSV, JSON and other permitted formats."}
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#F0D7D5] bg-[#F8EEEE] p-3.5 text-sm text-[#A34E4B]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p className="min-w-0 flex-1 leading-5">{error}</p>
                    <button
                      type="button"
                      onClick={() => setError("")}
                      aria-label="Dismiss error"
                      className="shrink-0 text-[#B65B58] hover:text-[#8C3936]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-[#F0EEE9] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-1.5 text-xs text-[#98A2B3]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#5FB3A2]" />
                    Shared with your project workspace
                  </p>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={closeUploadDialog}
                      className="h-10 rounded-xl border border-[#E9E6E0] bg-white px-4 text-xs font-semibold text-[#667085] transition hover:bg-[#F8F7F4] disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={uploading || !selectedFile}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#5FB3A2] px-4 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-[#4C9F8E] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {uploading ? (
                        <>
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          Upload file
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
  iconClass,
  accent,
}: {
  icon: typeof File;
  label: string;
  value: string | number;
  detail: string;
  iconClass: string;
  accent: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-[16px] border border-[#E9E6E0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-0.5 hover:border-[#D7E8E2] hover:shadow-[0_8px_22px_rgba(15,23,42,0.055)] sm:p-6">
      <div
        className={`absolute inset-x-0 top-0 h-[2px] ${accent} opacity-70 transition group-hover:opacity-100`}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#667085]">{label}</p>
          <p className="mt-3 break-words text-[26px] font-semibold tracking-[-0.045em] text-[#0F172A] sm:text-[30px]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${iconClass}`}
        >
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-[#98A2B3]">{detail}</p>
    </div>
  );
}

function FeedbackBanner({
  type,
  message,
  onDismiss,
}: {
  type: "error" | "success";
  message: string;
  onDismiss: () => void;
}) {
  const isError = type === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm ${
        isError
          ? "border-[#F0D7D5] bg-[#F8EEEE] text-[#A34E4B]"
          : "border-[#D8E9DF] bg-[#EDF5F0] text-[#397B62]"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <Check className="mt-0.5 h-4 w-4 shrink-0" />
      )}

      <p className="min-w-0 flex-1 leading-5">{message}</p>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="shrink-0 opacity-70 transition hover:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function FileSection({
  title,
  description,
  icon: Icon,
  files,
  onChanged,
  onError,
}: {
  title: string;
  description: string;
  icon: typeof File;
  files: ClientFile[];
  onChanged: () => void;
  onError: (message: string) => void;
}) {
  const meta = Object.values(CATEGORY_META).find(
    (item) => item.title.toLowerCase() === title.toLowerCase()
  );

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              meta?.softColor ?? "bg-[#F4F2EE]"
            } ${meta?.color ?? "text-[#667085]"}`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                {title}
              </h2>

              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F4F2EE] px-1.5 text-[10px] font-bold tabular-nums text-[#667085]">
                {files.length}
              </span>
            </div>

            <p className="mt-0.5 text-xs text-[#98A2B3]">{description}</p>
          </div>
        </div>

        <span className="text-xs text-[#98A2B3]">
          {files.length} {files.length === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="overflow-visible rounded-[16px] border border-[#E9E6E0] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.025)]">
        {files.map((file) => (
          <FileRow
            key={file.id}
            file={file}
            onChanged={onChanged}
            onError={onError}
          />
        ))}
      </div>
    </section>
  );
}

function LoadingState() {
  return (
    <div className="rounded-[18px] border border-[#E9E6E0] bg-white px-5 py-16 text-center shadow-[0_2px_8px_rgba(15,23,42,0.025)]">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
        <LoaderCircle className="h-6 w-6 animate-spin" />
      </div>

      <p className="mt-5 text-base font-semibold text-[#0F172A]">
        Loading your project files
      </p>

      <p className="mt-2 text-sm text-[#667085]">
        Getting the latest files from your workspace.
      </p>

      <div className="mx-auto mt-7 max-w-md space-y-3">
        <div className="h-14 animate-pulse rounded-xl bg-[#F4F2EE]" />
        <div className="h-14 animate-pulse rounded-xl bg-[#F4F2EE]" />
        <div className="h-14 animate-pulse rounded-xl bg-[#F4F2EE]" />
      </div>
    </div>
  );
}

function NoProjectsState() {
  return (
    <div className="rounded-[18px] border border-dashed border-[#D8D4CC] bg-white px-5 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
        <FolderOpen className="h-6 w-6" />
      </div>

      <h3 className="mt-5 text-lg font-semibold tracking-[-0.025em] text-[#0F172A]">
        No projects available yet
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#667085]">
        Files are organized by project. Once a project is available to your
        account, its shared files will appear here.
      </p>
    </div>
  );
}

function EmptyState({
  hasFiles,
  onUpload,
}: {
  hasFiles: boolean;
  onUpload: () => void;
}) {
  return (
    <div className="rounded-[18px] border border-dashed border-[#D8D4CC] bg-white px-5 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1] text-[#397B62]">
        {hasFiles ? (
          <Search className="h-6 w-6" />
        ) : (
          <ArrowDownToLine className="h-6 w-6" />
        )}
      </div>

      <h3 className="mt-5 text-lg font-semibold tracking-[-0.025em] text-[#0F172A]">
        {hasFiles ? "No files in this category" : "Your workspace is ready"}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#667085]">
        {hasFiles
          ? "Try another category above to find the files you need."
          : "Upload your first file to start organizing project assets and sharing resources with your team."}
      </p>

      {!hasFiles && (
        <button
          type="button"
          onClick={onUpload}
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#5FB3A2] px-4 text-xs font-bold text-[#0F172A] shadow-sm transition hover:bg-[#4C9F8E]"
        >
          <Plus className="h-4 w-4" />
          Upload your first file
        </button>
      )}
    </div>
  );
}
