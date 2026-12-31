"use client";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, LockKeyhole, Sparkles } from "lucide-react";

interface AuthLayoutProps {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}

const ease = [0.22, 1, 0.36, 1] as const;

export const AuthLayout = ({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <main className="min-h-screen bg-[#F8F7F4]">
      <div className="grid min-h-screen lg:grid-cols-[1fr_0.9fr]">
        {/* Form side */}
        <section className="flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-16 xl:px-24">
          <Link href="/" aria-label="Artisanery Tech home" className="w-fit">
            <Image
              src="/images/logo/logo_textdark.png"
              alt="Artisanery Tech"
              width={190}
              height={52}
              priority
              className="h-auto w-[155px] object-contain"
            />
          </Link>

          <div className="flex flex-1 items-center justify-center py-14">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease }}
              className="w-full max-w-[420px]"
            >
              <div className="mb-8">
                <div className="mb-5 flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#568F83]">
                    {eyebrow}
                  </span>
                </div>

                <h1 className="text-4xl font-medium leading-[1.05] tracking-[-0.06em] text-[#0F172A] sm:text-5xl">
                  {title}
                </h1>

                <p className="mt-4 max-w-sm text-sm leading-7 text-[#64748B]">
                  {description}
                </p>
              </div>

              {children}

              <div className="mt-8 border-t border-[#0F172A]/[0.08] pt-6">
                {footer}
              </div>
            </motion.div>
          </div>

          <div className="flex items-center justify-between gap-4 text-[10px] text-[#94A3B8]">
            <span>© {new Date().getFullYear()} Artisanery Tech</span>
            <Link
              href="/"
              className="transition-colors hover:text-[#0F172A]"
            >
              Back to website
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
};
