// app/dashboard/certificate/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuth, useUser } from "@clerk/clerk-react";
import { ChevronLeft, Printer, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/app/components/ui/Button";
import { usePlatform } from "@/hooks/usePlatform";

interface CertificateRecord {
  certificate_code: string;
  course_slug: string;
  course_title: string;
  recipient_name: string;
  score: number;
  total: number;
  percentage: number;
  issued_at: string;
}

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none w-8 h-8 sm:w-12 sm:h-12 ${className}`}
    >
      <path d="M2 46V2H46" stroke="#0E2C4D" strokeWidth="2.2" />
      <path d="M9 39V9H39" stroke="#D49700" strokeWidth="1.5" />
      <path d="M16 32V16H32" stroke="#FFB600" strokeWidth="1.2" />
      <rect x="2" y="2" width="7" height="7" fill="#FFB600" stroke="#0E2C4D" strokeWidth="1.2" />
      <path d="M16 24H24V16" stroke="#D49700" strokeWidth="1.2" />
      <circle cx="20" cy="20" r="1.8" fill="#0E2C4D" />
    </svg>
  );
}

export default function CertificatePage() {
  const { user } = useUser();
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { isCapacitor } = usePlatform();

  const [cert, setCert] = useState<CertificateRecord | null>(null);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let active = true;
    const loadCert = async () => {
      try {
        const token = await getToken();
        if (!token) return;
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/certificates`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        const b1 = Array.isArray(data?.certificates)
          ? data.certificates.find((c: CertificateRecord) => c.course_slug === "beginner_1")
          : null;
        if (active && b1) {
          setCert(b1);
        }
      } catch {}
    };
    loadCert();
    return () => {
      active = false;
    };
  }, [getToken, isLoaded, isSignedIn]);

  const fullName =
    (cert?.recipient_name && cert.recipient_name !== "Dedicated Scholar"
      ? cert.recipient_name
      : null) ||
    user?.fullName ||
    user?.firstName ||
    "Dedicated Scholar";

  const issuedDateObj = cert?.issued_at ? new Date(cert.issued_at) : new Date();
  const dateStr = isNaN(issuedDateObj.getTime())
    ? new Date().toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })
    : issuedDateObj.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center py-8 sm:py-10 px-4">
      {/* Top Bar (Hidden during Print) */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mb-8 no-print">
        <Link
          href="/dashboard/certificates"
          className="flex items-center gap-2 text-sm font-bold text-ink-light hover:text-ink transition-colors"
        >
          <ChevronLeft size={16} /> All Certificates
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/dashboard/lessons?hub=beginner2">
            <Button variant="secondary" className="gap-2 px-5 py-2.5 text-xs sm:text-sm">
              Start Beginner 2 <ArrowRight size={15} />
            </Button>
          </Link>
          {!isCapacitor && (
            <Button onClick={() => window.print()} className="gap-2 px-6 py-2.5 text-xs sm:text-sm">
              <Printer size={16} /> Print / Save as PDF
            </Button>
          )}
        </div>
      </div>

      {/* The Official Scholar's Edition Certificate */}
      <div
        id="print-certificate"
        className="relative bg-[#F2EDE1] w-full max-w-[1040px] aspect-[1.414/1] shadow-2xl p-3 sm:p-6 flex items-center justify-center overflow-hidden mx-auto"
      >
        {/* Outer Navy Frame */}
        <div className="w-full h-full bg-[#FAF6EC] border-[3px] border-[#0E2C4D] p-2 sm:p-3 flex items-center justify-center relative">
          {/* Inner Double Gold Frame */}
          <div className="w-full h-full border-[2px] border-[#FFB600] p-1 sm:p-1.5 flex items-center justify-center relative">
            <div className="w-full h-full border border-[#D49700]/60 px-6 sm:px-14 py-4 sm:py-8 flex flex-col items-center justify-between text-center relative overflow-hidden">
              {/* Four Traditional Stepped-Fretwork Corner Ornaments */}
              <CornerOrnament className="absolute top-2 left-2" />
              <CornerOrnament className="absolute top-2 right-2 rotate-90" />
              <CornerOrnament className="absolute bottom-2 right-2 rotate-180" />
              <CornerOrnament className="absolute bottom-2 left-2 -rotate-90" />

              {/* Subtle Centered Gold Mandala Watermark (placed first in DOM — no z-index isolation!) */}
              <img
                src="/motif_mandala_gold.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[56%] max-w-[460px] object-contain opacity-[0.065]"
              />

              {/* TOP HEADER WITH BIGGER TRANSPARENT LOPLAO LOGO */}
              <div className="relative flex flex-col items-center w-full">
                <div className="flex items-center justify-center gap-4 sm:gap-6 mb-1.5 sm:mb-2.5 w-full max-w-lg">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D49700] to-[#0E2C4D]/60" />
                  <img
                    src="/logo_transparent.png"
                    alt="Loplao Logo"
                    className="w-12 h-12 sm:w-20 sm:h-20 object-contain mix-blend-multiply"
                  />
                  <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#D49700] to-[#0E2C4D]/60" />
                </div>

                <div className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.28em] text-[#D49700] mb-1">
                  Loplao · Learn Tibetan UK
                </div>

                <h1 className="font-serif font-normal text-2xl sm:text-5xl text-[#0E2C4D] tracking-tight leading-tight">
                  Certificate of Completion
                </h1>

                <p className="font-tibetan text-lg sm:text-2xl text-[#1B4571] leading-normal mt-0.5 sm:mt-1">
                  བོད་སྐད་སློབ་སྦྱོང་ལག་ཁྱེར།
                </p>

                {/* Ornamental Gold Diamond Divider */}
                <div className="flex items-center justify-center gap-2.5 mt-2 sm:mt-2.5 w-40 sm:w-56">
                  <div className="h-[1px] flex-1 bg-[#D49700]/70" />
                  <div className="w-2 h-2 rotate-45 bg-[#FFB600] border border-[#0E2C4D]/40" />
                  <div className="h-[1px] flex-1 bg-[#D49700]/70" />
                </div>
              </div>

              {/* MIDDLE: RECIPIENT & ACHIEVEMENT */}
              <div className="relative flex flex-col items-center my-auto py-1.5 sm:py-2.5">
                <p className="font-serif italic text-xs sm:text-[15px] text-[#1B4571] mb-1 sm:mb-1.5">
                  This is proudly awarded to
                </p>

                <h2 className="font-serif font-normal text-2xl sm:text-5xl text-[#0E2C4D] pb-2 sm:pb-2.5 px-8 sm:px-14 border-b border-[#D49700]/70 leading-tight mb-2.5 sm:mb-3.5">
                  {fullName}
                </h2>

                <p className="max-w-xl text-[11px] sm:text-[14.5px] leading-relaxed text-[#1B4571] px-2">
                  for successfully completing the <strong className="text-[#0E2C4D]">Beginner 1: Foundations</strong> curriculum,
                  demonstrating mastery of the thirty consonants, four vowels, superscripts, subscripts,
                  prefixes, suffixes, and the core rules of Tibetan phonology.
                </p>

                {cert && cert.total > 0 && (
                  <div className="mt-2.5 sm:mt-3.5 inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#FFF5D6] border border-[#FFB600]/80 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#0E2C4D]">
                    <span>Final Assessment Score</span>
                    <span className="text-[#D49700]">·</span>
                    <span>
                      {cert.score} / {cert.total} ({cert.percentage}%)
                    </span>
                  </div>
                )}
              </div>

              {/* BOTTOM: DATE, BLUE BUTTER LAMP IN GOLDEN MEDALLION SEAL & SIGNATURE */}
              <div className="relative w-full flex items-end justify-between px-2 sm:px-8 pt-1">
                <div className="flex flex-col items-center w-32 sm:w-52">
                  <span className="font-serif text-xs sm:text-lg text-[#0E2C4D] mb-1.5">
                    {dateStr}
                  </span>
                  <div className="w-full border-t border-[#0E2C4D]/45 pt-1.5 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#6A829A]">
                    Date Issued
                  </div>
                </div>

                {/* Golden Medallion Circle with Blue Butter Lamp */}
                <div className="flex flex-col items-center -mb-1">
                  <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-gradient-to-b from-[#FFF9E3] to-[#FFE79E] p-1 sm:p-1.5 shadow-md border-2 border-[#D49700] flex items-center justify-center">
                    <div className="w-full h-full rounded-full border border-[#FFB600] flex items-center justify-center p-2 sm:p-2.5">
                      <img
                        src="/motif_butter_lamp.png"
                        alt="Beginner 1 Butter Lamp Seal"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  {cert?.certificate_code && (
                    <span className="mt-1.5 font-mono text-[8px] sm:text-[10px] tracking-[0.16em] text-[#6A829A]">
                      {cert.certificate_code}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center w-36 sm:w-52">
                  <span className="font-serif italic text-xs sm:text-lg text-[#0E2C4D] mb-1.5">
                    Tenzin Choephel Ju
                  </span>
                  <div className="w-full border-t border-[#0E2C4D]/45 pt-1.5 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#6A829A]">
                    Loplao Academy
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Native Capacitor Hint Only */}
      {isCapacitor && (
        <p className="mt-6 text-[11px] font-bold uppercase tracking-widest text-ink-muted text-center no-print">
          Rotate your phone or take a screenshot to save your certificate — or open loplao.com on a browser to save as PDF!
        </p>
      )}
    </div>
  );
}
