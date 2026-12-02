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

      {/* The Official Certificate */}
      <div
        id="print-certificate"
        className="relative bg-white w-full max-w-[1000px] aspect-[1.414/1] sm:aspect-[1.35/1] md:aspect-[1.414/1] border-[10px] sm:border-[12px] border-surface-muted shadow-2xl p-3 sm:p-8 flex items-center justify-center overflow-hidden mx-auto print:border-none print:shadow-none"
      >
        {/* Inner Gold Border */}
        <div className="w-full h-full border-[3px] border-brand p-5 sm:p-11 flex flex-col items-center text-center relative z-10">
          {/* Faded Background Motif */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none z-0">
            <span className="font-tibetan text-[26rem] sm:text-[30rem] leading-none">ཨ</span>
          </div>

          <div className="relative z-10 flex flex-col items-center w-full h-full">
            <div className="w-16 h-1 bg-brand mb-5 sm:mb-8"></div>

            <h3 className="text-[10px] sm:text-[13px] font-bold uppercase tracking-[0.3em] text-ink-muted mb-2 sm:mb-3">
              Certificate of Completion
            </h3>

            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-ink mb-2 sm:mb-4">
              Learn Tibetan
            </h1>

            <p className="font-tibetan text-xl sm:text-3xl text-brand-dark mb-5 sm:mb-8 leading-normal">
              བོད་སྐད་སློབ་སྦྱོང་།
            </p>

            <p className="text-[12px] sm:text-[15px] font-medium text-ink-light italic mb-2 sm:mb-3">
              This certifies that
            </p>

            <h2 className="font-serif text-2xl sm:text-5xl text-ink mb-4 sm:mb-7 border-b border-border-strong pb-3 px-8 sm:px-12 inline-block">
              {fullName}
            </h2>

            <p className="max-w-xl text-[12px] sm:text-[15px] leading-relaxed text-ink-light mb-3">
              has successfully completed the <strong>Beginner 1: Foundations</strong> curriculum.
              They have demonstrated mastery of the thirty consonants, four vowels, superscripts, subscripts,
              prefixes, suffixes, and the core rules of Tibetan phonology.
            </p>

            {cert && cert.total > 0 && (
              <p className="text-[11px] sm:text-[13px] font-bold tracking-wider uppercase text-brand-dark mb-auto">
                Final Assessment Score: {cert.score} / {cert.total} ({cert.percentage}%)
              </p>
            )}
            {(!cert || !cert.total) && <div className="mb-auto" />}

            {/* Signature & Date Area */}
            <div className="w-full flex items-end justify-between mt-6 sm:mt-4 px-2 sm:px-10">
              <div className="flex flex-col items-center w-36 sm:w-44">
                <span className="font-serif text-sm sm:text-xl text-ink mb-1.5">{dateStr}</span>
                <div className="w-full border-t border-border-strong pt-1.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                  Date Issued
                </div>
              </div>

              {/* Gold Seal Element */}
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-full bg-brand-light border-2 border-brand flex items-center justify-center shadow-sm">
                  <span className="font-tibetan text-3xl sm:text-4xl text-brand-dark leading-none pt-1">༄༅།</span>
                </div>
                {cert?.certificate_code && (
                  <span className="mt-2 font-mono text-[9px] sm:text-[10px] tracking-widest text-ink-muted">
                    {cert.certificate_code}
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center w-36 sm:w-44">
                <span className="font-serif text-sm sm:text-xl italic text-ink mb-1.5">Loplao</span>
                <div className="w-full border-t border-border-strong pt-1.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-ink-muted">
                  Curriculum Team
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Hint */}
      {isCapacitor && (
        <p className="mt-6 text-[11px] font-bold uppercase tracking-widest text-ink-muted text-center no-print">
          Rotate your phone or take a screenshot to save your certificate — or open loplao.com on desktop to print as PDF!
        </p>
      )}
    </div>
  );
}
