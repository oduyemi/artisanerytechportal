"use client";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Layers3,
  MoveUpRight,
  ShieldCheck,
} from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;

export const CTA = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden bg-[#0F172A] py-16 sm:py-20 lg:py-24">
      {/* Background details */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -right-40 -top-56 h-[500px] w-[500px] rounded-full border border-[#5FB3A2]/15" />
        <div className="absolute -right-16 -top-32 h-[320px] w-[320px] rounded-full border border-dashed border-[#5FB3A2]/20" />
        <div className="absolute -bottom-72 -left-48 h-[450px] w-[450px] rounded-full bg-[#5FB3A2]/[0.08] blur-[100px]" />
        <div className="absolute left-[8%] top-0 hidden h-full w-px bg-white/[0.06] lg:block" />
      </div>

      <div className="relative mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.58fr] lg:gap-16">
          {/* CTA Copy */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease }}
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-[#5FB3A2]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5FB3A2]">
                The next page is yours
              </span>
            </div>

            <h2 className="mt-7 max-w-2xl text-[clamp(2.8rem,5.5vw,5.5rem)] font-medium leading-[0.94] tracking-[-0.075em] text-white">
              The work doesn&apos;t stop{" "}
              <span className="text-[#5FB3A2]">here.</span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#CBD5E1] sm:text-base">
              Step into your workspace. Your projects, updates,
              conversations and shared resources are all part of the
              journey.
            </p>
          </motion.div>

          {/* Access Card */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.12, ease }}
            className="relative"
          >
            <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-wide text-[#94A3B8]">
                  YOUR WORKSPACE
                </span>
                <ArrowUpRight size={17} className="text-[#5FB3A2]" />
              </div>

              <div className="mt-7 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#5FB3A2] text-[#0F172A]">
                  <Layers3 size={22} />
                </div>

                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-white">
                    Come on in.
                  </h3>

                  <p className="mt-1.5 max-w-xs text-sm leading-6 text-[#94A3B8]">
                    Your dedicated space to stay informed and connected
                    with the team.
                  </p>
                </div>
              </div>

              <Link
                href="/login"
                className="group mt-7 flex min-h-12 w-full items-center justify-between rounded-full bg-[#5FB3A2] px-5 text-sm font-semibold text-[#0F172A] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#5FB3A2]/10"
              >
                Access client portal
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F172A] text-[#5FB3A2] transition-transform duration-300 group-hover:rotate-45">
                  <MoveUpRight size={15} />
                </span>
              </Link>

              <div className="mt-4 flex items-center gap-2">
                <ShieldCheck size={13} className="text-[#5FB3A2]" />
                <span className="text-[10px] text-[#94A3B8]">
                  Secure, private client access.
                </span>
              </div>
            </div>

            {/* Small annotation */}
            <div className="absolute -right-2 -top-5 hidden rotate-3 rounded-lg bg-[#5FB3A2] px-3 py-2 sm:block">
              <p className="font-mono text-[8px] uppercase tracking-[0.12em] text-[#0F172A]/60">
                Keep building
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#0F172A]">
                Good things ahead.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
