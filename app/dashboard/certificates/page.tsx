// app/dashboard/certificates/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth, useUser } from "@clerk/clerk-react";
import {
  Award,
  ArrowRight,
  CheckCircle2,
  Lock,
  Loader2,
  Printer,
  ChevronLeft,
  Clock,
} from "lucide-react";
import { usePlatform } from "@/hooks/usePlatform";
import { useDevBypass } from "@/hooks/useDevBypass";
import { SiteFooter } from "@/app/components/ui/SiteFooter";
import { isBeginner1Module } from "@/app/data/syllabus";

interface CertificateRecord {
  id?: number;
  certificate_code: string;
  course_slug: string;
  course_title: string;
  recipient_name: string;
  score: number;
  total: number;
  percentage: number;
  issued_at: string;
}

const UPCOMING_CERTIFICATES = [
  {
    slug: "beginner_2",
    title: "Beginner 2: Everyday Tibetan",
    tibetan: "ཉིན་རེའི་བོད་སྐད།",
    description: "Earned upon completing all Beginner 2 practical units and its Capstone Assessment.",
    status: "In Progress",
  },
  {
    slug: "intermediate",
    title: "Intermediate Tibetan",
    tibetan: "བར་རིམ་བོད་སྐད།",
    description: "Earned upon completing Pre-Intermediate and Intermediate grammar, register, and reading.",
    status: "Upcoming",
  },
  {
    slug: "advanced",
    title: "Advanced Scholar",
    tibetan: "མཐོ་རིམ་བོད་སྐད།",
    description: "Earned upon completing Classical grammar, literary register, and canonical reading.",
    status: "Upcoming",
  },
];

function formatUKDate(iso?: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function CertificatesGalleryPage() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const { isNative } = usePlatform();
  const { isDevUnlocked } = useDevBypass();

  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [b1Eligible, setB1Eligible] = useState(false);
  const [b1CompletedUnits, setB1CompletedUnits] = useState(0);
  const [b1TotalUnits, setB1TotalUnits] = useState(7);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;
    let active = true;

    const loadAll = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        const [certRes, progRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/certificates`, {
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => null),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/progress?user_id=${user.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => null),
        ]);

        if (!active) return;

        if (certRes && certRes.ok) {
          const cData = await certRes.json();
          if (Array.isArray(cData?.certificates)) {
            setCertificates(cData.certificates);
          }
          if (cData?.b1_eligible) {
            setB1Eligible(true);
          }
        }

        if (progRes && progRes.ok) {
          const pData = await progRes.json();
          if (Array.isArray(pData?.modules)) {
            const b1 = pData.modules.filter((m: any) => isBeginner1Module(m.module_id));
            const done = b1.filter((m: any) => m.status === "completed").length;
            setB1CompletedUnits(done);
            setB1TotalUnits(Math.max(b1.length, 7));
            if (b1.length >= 7 && done >= 7) {
              setB1Eligible(true);
            }
          }
        }
      } catch {
        // Ignore transient network errors
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [user, isLoaded, isSignedIn, getToken]);

  const b1Cert = certificates.find((c) => c.course_slug === "beginner_1") || null;
  const hasEarnedB1 = Boolean(b1Cert) || b1Eligible;
  const b1Pct = Math.round((b1CompletedUnits / Math.max(1, b1TotalUnits)) * 100);

  return (
    <div className="min-h-full flex flex-col justify-between animate-in fade-in duration-300">
      <div className={isNative ? "px-5 pt-12 pb-20" : "w-full max-w-4xl mx-auto pb-12"}>
        {/* Top Back Link on Mobile */}
        {isNative && (
          <div className="mb-5">
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-ink-muted hover:text-ink transition-colors"
            >
              <ChevronLeft size={15} /> Back to Profile
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="pb-7 mb-8 border-b border-border-subtle">
          <div className="font-tibetan text-2xl sm:text-3xl text-brand-dark leading-normal pb-0.5">
            ལག་ཁྱེར།
          </div>
          <h1 className="font-serif font-normal text-3xl sm:text-4xl text-ink leading-tight">
            My Certificates
          </h1>
          <p className="text-sm text-ink-light mt-2 max-w-2xl leading-relaxed">
            Official certificates earned for completing Loplao courses. You can view, print, or save any earned certificate as a PDF at any time.
          </p>
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-ink-muted">
            <Loader2 size={28} className="animate-spin text-brand mb-3" />
            <p className="text-xs font-bold uppercase tracking-widest">Loading certificates...</p>
          </div>
        ) : (
          <div className="space-y-10">
            {/* EARNED CERTIFICATES */}
            <section>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dark mb-4">
                Earned Certificates ({hasEarnedB1 ? Math.max(certificates.length, 1) : 0})
              </div>

              {hasEarnedB1 ? (
                <div className="space-y-4">
                  <div className="bg-surface border-2 border-brand/60 rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
                    <img
                      src="/motif_mandala_gold.png"
                      alt=""
                      aria-hidden="true"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="pointer-events-none select-none absolute -right-12 -top-12 w-48 h-48 object-contain opacity-[0.07]"
                    />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-brand-light border border-brand/40 text-brand-dark flex items-center justify-center shrink-0 shadow-xs">
                          <Award size={28} />
                        </div>
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-2">
                            <CheckCircle2 size={12} /> Verified · Completed
                          </div>
                          <h2 className="font-serif font-normal text-2xl sm:text-3xl text-ink leading-snug">
                            {b1Cert?.course_title || "Beginner 1: Foundations"}
                          </h2>
                          <div className="font-tibetan text-lg text-brand-dark leading-normal pb-1">
                            བོད་སྐད་སློབ་སྦྱོང་།
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-ink-light">
                            {b1Cert && b1Cert.total > 0 && (
                              <span>
                                Score:{" "}
                                <strong className="text-ink">
                                  {b1Cert.score} / {b1Cert.total} ({b1Cert.percentage}%)
                                </strong>
                              </span>
                            )}
                            {b1Cert?.issued_at && (
                              <span>
                                Issued: <strong className="text-ink">{formatUKDate(b1Cert.issued_at)}</strong>
                              </span>
                            )}
                            {b1Cert?.certificate_code && (
                              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-paper border border-border-subtle text-ink-muted">
                                {b1Cert.certificate_code}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-2.5">
                        <Link href="/dashboard/certificate" className="w-full">
                          <button
                            type="button"
                            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-ink hover:bg-ink-light text-white text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                          >
                            <Printer size={15} /> View &amp; Save PDF
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-surface border border-border-subtle rounded-3xl p-6 sm:p-8 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-paper border border-border-subtle text-ink-muted flex items-center justify-center shrink-0">
                        <Award size={22} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-widest text-brand-dark mb-1">
                          Next Available Certificate
                        </div>
                        <h2 className="font-serif font-normal text-xl sm:text-2xl text-ink mb-1">
                          Beginner 1: Foundations
                        </h2>
                        <p className="text-xs sm:text-sm text-ink-light leading-relaxed mb-3">
                          Complete all 6 foundational units and pass Unit 7 (Capstone Assessment) with 80% or higher to earn your official certificate.
                        </p>
                        <div className="max-w-xs">
                          <div className="flex items-center justify-between text-[11px] font-semibold mb-1">
                            <span className="text-ink-muted">
                              {b1CompletedUnits} of {b1TotalUnits} units completed
                            </span>
                            <span className="text-brand-dark tabular-nums">{b1Pct}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-surface-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand rounded-full transition-all duration-500"
                              style={{ width: `${Math.max(b1Pct, b1Pct > 0 ? 4 : 0)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <Link href="/dashboard/lessons?hub=beginner1">
                        <button
                          type="button"
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-brand hover:bg-brand-dark text-ink text-xs sm:text-sm font-bold transition-colors shadow-xs cursor-pointer"
                        >
                          Continue Beginner 1 <ArrowRight size={15} />
                        </button>
                      </Link>
                      {isDevUnlocked && (
                        <Link href="/dashboard/certificate">
                          <button
                            type="button"
                            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-paper border border-border-strong hover:border-ink text-ink text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Preview Certificate (Dev)
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* FUTURE COURSE CERTIFICATES */}
            <section>
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-muted mb-4">
                Upcoming Course Certificates
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {UPCOMING_CERTIFICATES.map((item) => (
                  <div
                    key={item.slug}
                    className="bg-surface/80 border border-border-subtle rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="w-9 h-9 rounded-xl bg-surface-muted border border-border-subtle text-ink-muted flex items-center justify-center">
                          <Lock size={15} />
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface-muted border border-border-subtle text-[9px] font-bold uppercase tracking-widest text-ink-muted">
                          <Clock size={10} /> {item.status}
                        </span>
                      </div>
                      <h3 className="font-serif font-normal text-lg text-ink leading-snug">
                        {item.title}
                      </h3>
                      <div className="font-tibetan text-sm text-ink-muted leading-normal pb-1">
                        {item.tibetan}
                      </div>
                      <p className="text-xs text-ink-light leading-relaxed mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      {!isNative && (
        <div className="-mx-6 md:-mx-12 -mb-6 md:-mb-12 mt-14">
          <SiteFooter />
        </div>
      )}
    </div>
  );
}
