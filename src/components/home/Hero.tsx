"use client";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  CheckCheck,
  FileText,
  FolderKanban,
  GitBranch,
  Layers3,
  LockKeyhole,
  MessageSquare,
  Sparkles,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

const reveal = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};


export const Hero = () => {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden bg-[#F8F7F4]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-y-0 left-[7.5%] hidden w-px bg-[#0F172A]/[0.045] lg:block" />
        <div className="absolute inset-y-0 right-[7.5%] hidden w-px bg-[#0F172A]/[0.045] lg:block" />
        <div className="absolute right-[-10rem] top-[-15rem] h-[36rem] w-[36rem] rounded-full border border-[#5FB3A2]/20" />
        <div className="absolute right-[-5rem] top-[-10rem] h-[26rem] w-[26rem] rounded-full border border-dashed border-[#5FB3A2]/20" />
      </div>

      <div className="relative mx-auto max-w-[1600px] px-6 pb-24 pt-20 sm:px-10 sm:pt-28 lg:px-24 lg:pb-36 lg:pt-32">
        <div className="grid items-center gap-16 lg:grid-cols-[1fr_0.95fr] lg:gap-10">
          <motion.div
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={stagger}
            className="relative z-10"
          >
            {/* <motion.div variants={reveal}>
              <div className="flex items-center gap-3">
                <span className="h-px w-9 bg-[#5FB3A2]" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#64748B]">
                  Artisanery Tech
                </span>
                <span className="text-[10px] text-[#94A3B8]">/</span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#94A3B8]">
                  Client journal
                </span>
              </div>
            </motion.div> */}

            <motion.h1
              variants={reveal}
              className="mt-[-7%] max-w-3xl text-[clamp(4rem,8vw,8.5rem)] font-medium leading-[0.84] tracking-[-0.09em] text-[#0F172A]"
            >
              Work
              <br />
              worth
              <br />
              <span className="relative inline-block text-[#5FB3A2]">
                following.
                {/* <svg
                  viewBox="0 0 380 22"
                  fill="none"
                  className="absolute -bottom-3 left-0 w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M2 15C105 3 267 3 378 14"
                    stroke="#5FB3A2"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg> */}
              </span>
            </motion.h1>

            <motion.div
              variants={reveal}
              className="mt-12 grid max-w-xl grid-cols-[3rem_1fr] gap-5"
            >
              <div className="flex justify-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0F172A]/10 bg-white">
                  <ArrowDown size={16} className="text-[#5FB3A2]" />
                </div>
              </div>

              <p className="text-base leading-8 text-[#64748B] sm:text-lg">
                Good products are never built in isolation. This is your
                space to follow the thinking, the making and everything
                happening in between.
              </p>
            </motion.div>

            <motion.div
              variants={reveal}
              className="mt-10 flex flex-wrap items-center gap-5"
            >
              <Link
                href="/login"
                className="group inline-flex items-center gap-5 rounded-full bg-[#0F172A] py-2 pl-7 pr-2 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#111C36] hover:shadow-xl hover:shadow-[#0F172A]/15"
              >
                Open your workspace
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5FB3A2] text-[#0F172A] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={19} />
                </span>
              </Link>

              <div className="flex items-center gap-2 text-xs text-[#64748B]">
                <LockKeyhole size={14} className="text-[#5FB3A2]" />
                Private client access
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 40, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 1, ease, delay: 0.15 }}
            className="relative mx-auto w-full max-w-[620px] lg:ml-auto"
          >
            <div className="absolute -right-3 -top-3 h-full w-full rotate-[5deg] rounded-[2rem] border border-[#5FB3A2]/30 bg-[#EAF4F1] sm:-right-5 sm:-top-5" />
            <div className="absolute -bottom-4 -left-4 h-full w-full -rotate-[3deg] rounded-[2rem] border border-[#0F172A]/10 bg-[#F4F2EE]" />
            <div className="relative rounded-[1.7rem] border border-[#0F172A]/10 bg-white p-5 shadow-[0_30px_80px_rgba(15,23,42,0.12)] sm:rounded-[2rem] sm:p-8">
              <div className="py-7">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.19em] text-[#5FB3A2]">
                    PROJECT STUDY
                  </span>
                  <span className="flex items-center gap-2 rounded-full bg-[#EAF4F1] px-3 py-1.5 text-[9px] font-semibold text-[#397B62]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                    In progress
                  </span>
                </div>

                <h2 className="mt-4 max-w-sm text-3xl font-medium leading-[1.02] tracking-[-0.07em] text-[#0F172A] sm:text-5xl">
                  An idea,
                  <br />
                  becoming a
                  <br />
                  <span className="text-[#5FB3A2]">real thing.</span>
                </h2>

                <p className="mt-5 max-w-sm text-xs leading-6 text-[#64748B]">
                  From the first conversation to the final details. Every
                  decision has a place in the journey.
                </p>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-[#0F172A] p-5 sm:p-7">
                <div className="absolute -right-14 -top-16 h-52 w-52 rounded-full border border-[#5FB3A2]/20" />
                <div className="absolute -right-4 -top-6 h-32 w-32 rounded-full border border-dashed border-[#5FB3A2]/30" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[9px] text-[#94A3B8]">
                      THE DELIVERY MAP
                    </span>
                    <GitBranch size={15} className="text-[#5FB3A2]" />
                  </div>

                  {/* Connected stages */}
                  <div className="relative mt-8 grid grid-cols-4">
                    <div className="absolute left-3 right-3 top-3 h-px bg-white/15" />
                    <div className="absolute left-3 top-3 h-px w-[62%] bg-[#5FB3A2]" />

                    {[
                      { label: "Discover", state: "done" },
                      { label: "Define", state: "done" },
                      { label: "Create", state: "active" },
                      { label: "Evolve", state: "next" },
                    ].map((item, index) => (
                      <div key={item.label} className="relative">
                        <div
                          className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full ${
                            item.state === "done"
                              ? "bg-[#5FB3A2] text-[#0F172A]"
                              : item.state === "active"
                                ? "border border-[#5FB3A2] bg-[#0F172A] text-[#5FB3A2]"
                                : "border border-white/20 bg-[#0F172A] text-[#94A3B8]"
                          }`}
                        >
                          {item.state === "done" ? (
                            <Check size={12} />
                          ) : (
                            <span className="font-mono text-[8px]">
                              0{index + 1}
                            </span>
                          )}
                        </div>
                        <p
                          className={`mt-3 text-[8px] sm:text-[10px] ${
                            item.state === "active"
                              ? "font-semibold text-[#8AD1BF]"
                              : "text-[#94A3B8]"
                          }`}
                        >
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[9px] text-[#94A3B8]">
                        Current chapter
                      </p>
                      <p className="mt-1 text-xs font-semibold text-white">
                        Engineering & refinement
                      </p>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5FB3A2] text-[#0F172A]">
                      <ArrowUpRight size={17} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#0F172A]/10 p-3">
                  <div className="flex items-center justify-between">
                    <FileText size={15} className="text-[#5FB3A2]" />
                    <span className="font-mono text-[8px] text-[#94A3B8]">
                      REF. 01
                    </span>
                  </div>
                  <p className="mt-4 text-[10px] font-semibold text-[#0F172A]">
                    Project documents
                  </p>
                  <p className="mt-1 text-[9px] text-[#94A3B8]">
                    Plans and deliverables
                  </p>
                </div>

                <div className="rounded-xl border border-[#0F172A]/10 p-3">
                  <div className="flex items-center justify-between">
                    <MessageSquare size={15} className="text-[#5FB3A2]" />
                    <span className="font-mono text-[8px] text-[#94A3B8]">
                      REF. 02
                    </span>
                  </div>
                  <p className="mt-4 text-[10px] font-semibold text-[#0F172A]">
                    Shared conversations
                  </p>
                  <p className="mt-1 text-[9px] text-[#94A3B8]">
                    Feedback and decisions
                  </p>
                </div>
              </div>
            </div>

            {/* <motion.div
              animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -right-3 bottom-[22%] z-20 hidden rotate-[4deg] rounded-xl border border-[#0F172A]/10 bg-white px-4 py-3 shadow-xl sm:block lg:-right-8"
            >
              <div className="flex items-center gap-2">
                <CheckCheck size={15} className="text-[#5FB3A2]" />
                <span className="text-[10px] font-semibold text-[#0F172A]">
                  All in one place.
                </span>
              </div>
            </motion.div> */}
          </motion.div>
        </div>
      </div>
    </section>
  );
};


export const ClientExperience = () => {
  const reduceMotion = useReducedMotion();

  const items = [
    {
      number: "01",
      icon: FolderKanban,
      label: "PROJECTS",
      title: "Know where things stand.",
      description:
        "Follow active work, milestones and deliverables without having to piece together updates from different places.",
    },
    {
      number: "02",
      icon: MessageSquare,
      label: "COMMUNICATION",
      title: "Stay part of the conversation.",
      description:
        "Keep feedback, questions and important project decisions connected to the work.",
    },
    {
      number: "03",
      icon: FileText,
      label: "RESOURCES",
      title: "Find what matters.",
      description:
        "Keep important files, shared documents and project resources close at hand.",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-24">
        {/* Section introduction */}
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#5FB3A2]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#64748B]">
                The client experience
              </span>
            </div>

            <h2 className="mt-7 text-5xl font-medium leading-[0.95] tracking-[-0.07em] text-[#0F172A] sm:text-7xl">
              Less noise.
              <br />
              <span className="text-[#5FB3A2]">More clarity.</span>
            </h2>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <p className="max-w-md text-sm leading-8 text-[#64748B] sm:text-base">
              A good client relationship shouldn't depend on chasing
              information. The workspace brings the important parts of your
              project together, so you can stay informed and involved.
            </p>

            <span className="font-mono text-[10px] text-[#94A3B8]">
              THREE WAYS TO STAY CLOSE
            </span>
          </div>
        </div>

        {/* Asymmetric feature composition */}
        <div className="mt-20 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Featured panel */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 25 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease }}
            className="relative min-h-[440px] overflow-hidden rounded-[2rem] bg-[#0F172A] p-7 sm:p-10 lg:min-h-[550px]"
          >
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#5FB3A2]/20" />
            <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-dashed border-[#5FB3A2]/25" />

            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8AD1BF]">
                  01 / Project visibility
                </span>
                <FolderKanban size={19} className="text-[#5FB3A2]" />
              </div>

              <div className="mt-20">
                <h3 className="max-w-lg text-4xl font-medium leading-[1.02] tracking-[-0.06em] text-white sm:text-6xl">
                  See the work.
                  <br />
                  Understand the why.
                </h3>

                <p className="mt-6 max-w-sm text-sm leading-7 text-[#CBD5E1]">
                  A clearer picture of what's happening, what's next and how
                  each milestone contributes to the bigger goal.
                </p>
              </div>

              {/* Decorative project map */}
              <div className="mt-14 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] text-[#94A3B8]">
                    PROJECT MAP / 001
                  </span>
                  <span className="text-[9px] text-[#5FB3A2]">
                    A work in progress
                  </span>
                </div>

                <div className="mt-6 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-[#5FB3A2]" />
                  <div className="h-px flex-1 bg-[#5FB3A2]/60" />
                  <div className="h-2 w-2 rounded-full bg-[#5FB3A2]" />
                  <div className="h-px flex-1 bg-[#5FB3A2]/60" />
                  <div className="flex h-5 w-5 items-center justify-center rounded-full border border-[#5FB3A2]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5FB3A2]" />
                  </div>
                  <div className="h-px flex-1 bg-white/15" />
                  <div className="h-2 w-2 rounded-full bg-white/20" />
                </div>

                <div className="mt-3 flex justify-between text-[8px] text-[#94A3B8]">
                  <span>Planned</span>
                  <span>Designed</span>
                  <span>Building</span>
                  <span>Delivered</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Two supporting panels */}
          <div className="grid gap-4">
            {items.slice(1).map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.article
                  key={item.number}
                  initial={reduceMotion ? false : { opacity: 0, x: 25 }}
                  whileInView={
                    reduceMotion ? undefined : { opacity: 1, x: 0 }
                  }
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.8,
                    delay: reduceMotion ? 0 : index * 0.12,
                    ease,
                  }}
                  className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[2rem] border border-[#0F172A]/10 bg-[#F8F7F4] p-7 transition-colors duration-300 hover:bg-[#F4F2EE] sm:p-9"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#94A3B8]">
                      {item.number} / {item.label}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#5FB3A2] transition-all duration-300 group-hover:rotate-6 group-hover:bg-[#0F172A]">
                      <Icon size={18} />
                    </span>
                  </div>

                  <div className="mt-12">
                    <h3 className="text-2xl font-semibold tracking-[-0.05em] text-[#0F172A] sm:text-3xl">
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-sm text-sm leading-7 text-[#64748B]">
                      {item.description}
                    </p>
                  </div>

                  <div className="absolute bottom-7 right-7 text-[#5FB3A2] opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    <ArrowUpRight size={18} />
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* Closing statement */}
        <div className="mt-16 flex flex-col justify-between gap-5 border-t border-[#0F172A]/10 pt-7 sm:flex-row sm:items-center">
          <p className="text-sm font-medium text-[#0F172A]">
            One workspace. A more connected way to work.
          </p>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#94A3B8]">
            Less searching. More creating.
          </p>
        </div>
      </div>
    </section>
  );
};

