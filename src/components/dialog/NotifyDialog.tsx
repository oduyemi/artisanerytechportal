"use client";
import React, { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "framer-motion";
import { Inbox, X, ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";


export const NotifyDialog: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const res = await fetch("https://formspree.io/f/xgvzwkpy", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(e.currentTarget),
      });

      if (res.ok) {
        setShowToast(true);
        setName("");
        setEmail("");

        window.setTimeout(() => setShowToast(false), 3500);
      } else {
        alert("Something went wrong. Please try again.");
      }
    } catch {
      alert("Submission failed. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="group inline-flex h-11 items-center gap-2.5 rounded-full bg-[#0F172A] px-5 text-[12px] font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1C2944] hover:shadow-lg active:translate-y-0"
        >
          <Inbox
            size={16}
            strokeWidth={1.8}
            className="text-[#76C6B3]"
          />

          Notify Me

          <ArrowUpRight
            size={14}
            strokeWidth={1.8}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[4px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        </Dialog.Overlay>

        <Dialog.Content asChild>
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{
              duration: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[24px] border border-[#E9E6E0] bg-white shadow-[0_30px_90px_rgba(15,23,42,0.2)] outline-none"
          >
            {/* Modal header */}
            <div className="relative isolate overflow-hidden bg-[#0F172A] px-6 py-7 sm:px-8 sm:py-8">
              <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/[0.07]" />
              <div className="pointer-events-none absolute -right-6 -top-14 h-48 w-48 rounded-full border border-white/[0.07]" />
              <div className="pointer-events-none absolute right-10 top-10 h-28 w-28 rounded-full bg-[#5FB3A2]/20 blur-3xl" />

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close dialog"
                  className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X size={17} strokeWidth={1.8} />
                </button>
              </Dialog.Close>

              <div className="relative">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#76C6B3]">
                  <Sparkles size={20} strokeWidth={1.7} />
                </div>

                <Dialog.Title className="text-[23px] font-semibold tracking-[-0.035em] text-white sm:text-[26px]">
                  Stay in the Loop
                  <span className="text-[#76C6B3]">.</span>
                </Dialog.Title>

                <Dialog.Description className="mt-2 max-w-[300px] text-[12px] leading-relaxed text-white/55">
                  Something exciting is on the way. Leave your details
                  and we’ll let you know as soon as it’s live.
                </Dialog.Description>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#5FB3A2] via-[#76C6B3] to-transparent" />
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5 px-6 py-7 sm:px-8"
            >
              <div>
                <label
                  htmlFor="notify-name"
                  className="mb-2 block text-[11px] font-semibold text-[#344054]"
                >
                  Your name
                </label>

                <input
                  id="notify-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  className="h-11 w-full rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-3.5 text-[12px] text-[#0F172A] outline-none transition-all placeholder:text-[#98A2B3] focus:border-[#5FB3A2] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="notify-email"
                  className="mb-2 block text-[11px] font-semibold text-[#344054]"
                >
                  Email address
                </label>

                <input
                  id="notify-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="h-11 w-full rounded-xl border border-[#E9E6E0] bg-[#F9F8F6] px-3.5 text-[12px] text-[#0F172A] outline-none transition-all placeholder:text-[#98A2B3] focus:border-[#5FB3A2] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-5 text-[12px] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#1C2944] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Sending...
                  </>
                ) : (
                  <>
                    Notify Me
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.8}
                      className="text-[#76C6B3] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </>
                )}
              </button>

              <p className="text-center text-[10px] leading-relaxed text-[#98A2B3]">
                No spam, just a heads-up when we launch.
              </p>
            </form>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>

      {/* Success notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-5 right-5 z-[100] flex max-w-[calc(100%-40px)] items-center gap-3 rounded-2xl border border-[#D9EAE3] bg-white px-4 py-3.5 shadow-[0_12px_40px_rgba(15,23,42,0.12)] sm:bottom-7 sm:right-7"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF4F1] text-[#397B62]">
              <CheckCircle2 size={18} strokeWidth={1.8} />
            </div>

            <div>
              <p className="text-[12px] font-semibold text-[#0F172A]">
                You’re on the list!
              </p>
              <p className="mt-0.5 text-[10px] text-[#667085]">
                We’ll notify you when it launches.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
};
