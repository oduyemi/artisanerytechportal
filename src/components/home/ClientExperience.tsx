"use client";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, FileText, FolderKanban, MessageSquare } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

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
    <section id="experience" className="relative overflow-hidden bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-24">
        {/* Section introduction */}
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <h2 className="mt-2 text-5xl font-medium leading-[0.95] tracking-[-0.07em] text-[#0F172A] sm:text-7xl">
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
      </div>
    </section>
  );
};
