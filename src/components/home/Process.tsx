"use client";
import { motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export const Process = () => {
  const reduceMotion = useReducedMotion();
  const stages = [
    {
      number: "01",
      title: "Understand",
      word: "Listen.",
      description:
        "We start with the problem, the ambition and the people behind it. The best solutions begin with understanding.",
      symbol: "01—",
    },
    {
      number: "02",
      title: "Architect",
      word: "Imagine.",
      description:
        "We turn the understanding into a considered direction, with the right foundations and a clear path forward.",
      symbol: "02—",
    },
    {
      number: "03",
      title: "Engineer",
      word: "Create.",
      description:
        "We build, test and refine. Thoughtful execution, deliberate decisions and progress you can follow.",
      symbol: "03—",
    },
    {
      number: "04",
      title: "Steward",
      word: "Evolve.",
      description:
        "Our responsibility doesn't end at launch. We help what we build remain useful, reliable and ready for what's next.",
      symbol: "04—",
    },
  ];

  return (
    <section id="process" className="relative overflow-hidden bg-[#F4F2EE] py-24 sm:py-32">
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-24">
        {/* Heading */}
        <div className="grid gap-10 lg:grid-cols-[1fr_0.65fr] lg:items-end">
          <div>
            <h2 className="mt-2 text-5xl font-medium leading-[0.92] tracking-[-0.075em] text-[#0F172A] sm:text-7xl">
              Every great thing
              <br />
              <span className="text-[#5FB3A2]">has a process.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-8 text-[#64748B] lg:justify-self-end">
            We approach every engagement with intention. From the first
            question to the ongoing care of what we create, the journey is
            part of the outcome.
          </p>
        </div>

        {/* Process sequence */}
        <div className="relative mt-24">
          {/* Connecting rail */}
          <div className="absolute left-0 right-0 top-0 hidden h-px bg-[#0F172A]/15 lg:block" />

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {stages.map((stage, index) => (
              <motion.article
                key={stage.number}
                initial={reduceMotion ? false : { opacity: 0, y: 30 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.75,
                  delay: reduceMotion ? 0 : index * 0.12,
                  ease,
                }}
                className="group relative"
              >
                {/* Timeline marker */}
                <div className="absolute -top-[30px] left-0 hidden h-3 w-3 rounded-full border-[3px] border-[#F4F2EE] bg-[#5FB3A2] ring-1 ring-[#5FB3A2]/40 lg:block" />

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#5FB3A2]">
                    {stage.symbol}
                  </span>
                  <span className="text-[9px] text-[#94A3B8]">
                    {index === 0
                      ? "THE BEGINNING"
                      : index === 3
                        ? "THE CONTINUATION"
                        : "THE JOURNEY"}
                  </span>
                </div>

                <div className="mt-10 flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-[#0F172A]/10 bg-white transition-all duration-500 group-hover:bg-[#0F172A]">
                  <span className="text-6xl font-medium tracking-[-0.09em] text-[#0F172A]/[0.08] transition-all duration-500 group-hover:scale-110 group-hover:text-[#5FB3A2]">
                    {stage.number}
                  </span>
                </div>

                <p className="mt-8 font-mono text-[9px] uppercase tracking-[0.18em] text-[#94A3B8]">
                  {stage.word}
                </p>

                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.05em] text-[#0F172A]">
                  {stage.title}
                </h3>

                <p className="mt-4 max-w-xs text-sm leading-7 text-[#64748B]">
                  {stage.description}
                </p>

                <div className="mt-8 h-px w-full bg-[#0F172A]/10 transition-all duration-500 group-hover:bg-[#5FB3A2]" />
              </motion.article>
            ))}
          </div>
        </div>

        {/* Philosophy note */}
        <div className="mt-20 flex flex-col gap-6 rounded-[2rem] bg-[#0F172A] p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#5FB3A2]">
                A principle we believe in
              </p>
              <p className="mt-2 max-w-xl text-xl font-medium leading-snug tracking-tight text-white sm:text-2xl">
                Good software is a series of good decisions.
              </p>
            </div>
          </div>

          <p className="max-w-xs text-xs leading-6 text-[#94A3B8]">
            And good partnerships make those decisions together.
          </p>
        </div>
      </div>
    </section>
  );
};
