// app/components/lists/RabjungCalculator.tsx
"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { calculateRabjungYear } from "@/app/lib/rabjung";

export function RabjungCalculator() {
  const [year, setYear] = useState("1995");
  const result = calculateRabjungYear(Number(year));

  return (
    <section className="mt-6 overflow-hidden rounded-2xl bg-ink text-white shadow-md">
      <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <p className="inline-flex items-start sm:items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] text-brand">
            <Calculator className="size-4 shrink-0" /> Interactive tool · Rabjung calculator
          </p>
          <h2 className="mt-3 font-serif font-normal text-2xl text-white">
            Find your Tibetan element and animal year
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
            Enter a Gregorian year from 1027 to 2200 to calculate its place in
            the sixty-year cycle.
          </p>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setYear(year.trim());
          }}
        >
          <label htmlFor="rabjung-year" className="sr-only">
            Gregorian year
          </label>
          <input
            id="rabjung-year"
            type="number"
            min={1027}
            max={2200}
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="min-h-11 w-32 rounded-xl border border-white/25 bg-white/10 px-3 text-center text-base sm:text-sm font-semibold text-white outline-none focus:border-brand"
          />
          <button
            type="submit"
            className="min-h-11 rounded-xl bg-brand px-5 text-sm font-bold text-ink hover:bg-brand-dark transition-colors cursor-pointer"
          >
            Calculate
          </button>
        </form>
      </div>
      <div
        className="border-t border-white/15 px-6 py-5 sm:px-8"
        aria-live="polite"
      >
        {result ? (
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-white/65">
                {result.year} · Rabjung {result.rabjung} · Year{" "}
                {result.cyclePosition} of 60
              </p>
              <p className="mt-1 font-serif text-2xl text-brand">
                {result.english}
              </p>
            </div>
            <div className="sm:text-right">
              <p
                lang="bo"
                className="font-tibetan text-2xl leading-[1.9] text-white"
              >
                {result.tibetan}
              </p>
              <p className="text-sm italic text-white/75">{result.phonetic}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-white/75">
            Enter a whole year between 1027 and 2200.
          </p>
        )}
      </div>
    </section>
  );
}
