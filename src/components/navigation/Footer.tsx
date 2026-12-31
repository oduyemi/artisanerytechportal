import Image from "next/image";
import Link from "next/link";


export const Footer = () => {
  return (
    <footer className="border-t border-[#0F172A]/[0.08] bg-[#F8F7F4]">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-24">
        {/* Brand */}
        <Link
          href="https://www.artisanerytech.com"
          target="_blank"
          aria-label="Artisanery Tech home"
          className="inline-flex w-fit items-center"
        >
          <Image
            src="/images/logo/logo_textdark.png"
            alt="Artisanery Tech"
            width={170}
            height={46}
            className="h-auto w-[140px] object-contain"
          />
        </Link>

        {/* Copyright */}
        <p className="text-xs leading-6 text-[#64748B]">
          © {new Date().getFullYear()} Artisanery Tech. All rights reserved.
        </p>

        {/* Brand statement */}
        <p className="text-xs text-[#64748B]">
          Thoughtfully built.{" "}
          <span className="font-medium text-[#0F172A]">Built together.</span>
        </p>
      </div>
    </footer>
  );
};
