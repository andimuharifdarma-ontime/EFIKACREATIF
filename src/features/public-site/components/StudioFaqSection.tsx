"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { STUDIO_FAQ_SCHEMA_ITEMS } from "../seo/efika-jsonld";
import { ScrollReveal } from "./ScrollReveal";

const FAQ_ITEMS = STUDIO_FAQ_SCHEMA_ITEMS;

export function StudioFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-[72px] lg:py-24">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <ScrollReveal className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <p className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#ff4632] tabular-nums">
            [ 07 ] Tanya Jawab
          </p>
          <h2 className="text-3xl sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.1] text-[var(--pub-ink)]">
            Hal yang sering ditanyakan sebelum mulai{" "}
            <span className="font-editorial-italic text-[#ff4632] text-[1.12em]">
              berdiskusi.
            </span>
          </h2>
          <p className="text-[14.5px] leading-[1.6] text-[var(--pub-secondary)]">
            Masih ada pertanyaan seputar proses kreatif, tenggat, atau kebutuhan khusus brand
            Anda? Tanya Efika AI kapan saja.
          </p>
          <div className="pt-2">
            <Link
              href="/ai"
              className="group inline-flex items-center gap-2 text-[14px] font-semibold text-[#ff4632] hover:underline"
            >
              <span>Tanya Efika AI</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal className="lg:col-span-7 border-t border-[var(--pub-border)]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-[var(--pub-border)]">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left cursor-pointer"
                >
                  <span className="text-[16px] sm:text-[17px] font-semibold text-[var(--pub-ink)]">
                    {item.q}
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--pub-border)] text-[var(--pub-ink)] transition-transform duration-300",
                      isOpen && "rotate-45 border-[#ff4632] bg-[#ff4632] text-white",
                    )}
                  >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                  </span>
                </button>

                <div className="efika-accordion-content" data-open={isOpen}>
                  <div className="efika-accordion-inner">
                    <p className="pb-5 pr-8 text-[14.5px] leading-[1.65] text-[var(--pub-secondary)]">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
