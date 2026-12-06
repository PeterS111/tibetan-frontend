// app/components/home/MobileLanding.tsx
"use client";

import { useState } from "react";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  useSignIn,
} from "@clerk/clerk-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "../ui/Button";
import { usePlatform } from "@/hooks/usePlatform";
import {
  requestNativeSocialTicket,
  NativeSocialProvider,
} from "@/app/lib/nativeSocialAuth";

export function MobileLanding() {
  const { isCapacitor, platform } = usePlatform();
  const { isLoaded: isSignInLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();
  const [nativeLoading, setNativeLoading] =
    useState<NativeSocialProvider | null>(null);
  const [nativeError, setNativeError] = useState<string | null>(null);

  const handleNativeSocial = async (provider: NativeSocialProvider) => {
    if (!isSignInLoaded || !signIn || !setActive || nativeLoading) return;
    setNativeLoading(provider);
    setNativeError(null);
    try {
      const { ticket, isNewUser } = await requestNativeSocialTicket(provider);
      const attempt = await signIn.create({
        strategy: "ticket",
        ticket,
      });
      if (attempt.status === "complete" && attempt.createdSessionId) {
        await setActive({ session: attempt.createdSessionId });
        router.replace(isNewUser ? "/onboarding" : "/dashboard");
      } else {
        throw new Error("Could not activate session. Please try again.");
      }
    } catch (err: any) {
      const msg = String(err?.message || "");
      // Ignore silent user-cancel on native OS sheet
      if (!/cancel/i.test(msg)) {
        setNativeError(msg || "Sign-in failed. Please try again.");
      }
    } finally {
      setNativeLoading(null);
    }
  };

  return (
    <div className="relative flex flex-col h-[100dvh] w-full max-w-[100vw] overflow-hidden bg-paper">
      {/* 1. Background Image Wrapper */}
      <div className="absolute top-0 inset-x-0 h-[85vh] z-0 pointer-events-none">
        <img
          src="/hero-mobile.png"
          alt="Himalayas with Prayer Flags"
          className="w-full h-full object-cover object-top brightness-110"
        />
        <div className="absolute bottom-0 inset-x-0 h-[50vh] bg-gradient-to-t from-paper via-paper/90 to-transparent" />
      </div>

      {/* 2. Foreground Content */}
      <div
        className={`relative z-10 flex flex-col h-full w-full px-6 ${
          isCapacitor ? "pb-10" : "pb-6"
        }`}
      >
        {/* Spacer pushing the content down to align with the mountain peak */}
        <div className="flex-1" />

        {/* Middle Section: Logo & Text */}
        <div className="flex flex-col items-center w-full mb-8">
          <img
            src="/icon_t.png"
            alt="Loplao Seal"
            className="w-24 h-24 mb-5 object-contain drop-shadow-sm"
          />

          <h2 className="font-tibetan text-[22px] text-ink mb-2">སློབ་སླའོ།</h2>

          <h1 className="font-serif text-[28px] tracking-[0.3em] text-ink mb-4 pl-2">
            L O P L A O
          </h1>

          <p className="font-serif text-[15px] text-ink text-center leading-[1.6]">
            Learn Tibetan.
            <br />
            Connect with Tibetan culture
          </p>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5 mt-7">
            <div className="w-5 h-1.5 rounded-full bg-brand" />
            <div className="w-1.5 h-1.5 rounded-full bg-ink/20" />
            <div className="w-1.5 h-1.5 rounded-full bg-ink/20" />
          </div>
        </div>

        {/* Bottom Section: Call to Action */}
        <div className="w-full pb-safe">
          <SignedOut>
            {isCapacitor ? (
              <div className="space-y-2.5">
                {platform === "ios" && (
                  <button
                    type="button"
                    disabled={nativeLoading !== null}
                    onClick={() => handleNativeSocial("apple")}
                    className="w-full bg-black text-white hover:bg-neutral-900 font-semibold py-4 rounded-full text-[16px] shadow-md flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform disabled:opacity-60"
                  >
                    {nativeLoading === "apple" ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-5 h-5"
                        aria-hidden="true"
                      >
                        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                      </svg>
                    )}
                    Continue with Apple
                  </button>
                )}

                <button
                  type="button"
                  disabled={nativeLoading !== null}
                  onClick={() => handleNativeSocial("google")}
                  className="w-full bg-white text-ink border border-border-strong hover:bg-stone-50 font-semibold py-4 rounded-full text-[16px] shadow-md flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform disabled:opacity-60"
                >
                  {nativeLoading === "google" ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                      />
                    </svg>
                  )}
                  Continue with Google
                </button>

                {nativeError && (
                  <p className="text-xs text-rose-700 text-center font-medium pt-1">
                    {nativeError}
                  </p>
                )}

                <div className="pt-1 text-center">
                  <SignInButton mode="modal">
                    <button
                      type="button"
                      className="text-xs font-semibold text-ink-light hover:text-ink underline underline-offset-4 py-2 px-3"
                    >
                      Or continue with email
                    </button>
                  </SignInButton>
                </div>
              </div>
            ) : (
              <SignUpButton mode="modal">
                <Button className="w-full bg-ink text-white hover:bg-ink-light py-[18px] text-[17px] shadow-xl">
                  Get started
                </Button>
              </SignUpButton>
            )}
          </SignedOut>

          <SignedIn>
            <Link href="/dashboard" className="w-full">
              <Button className="w-full bg-ink text-white hover:bg-ink-light py-[18px] text-[17px] shadow-xl">
                Get started
              </Button>
            </Link>
          </SignedIn>

          {/* Subtle mobile-web-only navigation row for visitors & Google Sitelinks (hidden in Capacitor app) */}
          {!isCapacitor && (
            <nav
              aria-label="Explore Loplao"
              className="mt-2 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0 text-[11px] font-medium text-ink-muted"
            >
              <Link
                href="/courses"
                className="inline-flex items-center justify-center min-h-[44px] px-1.5 hover:text-ink transition-colors"
              >
                Courses
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center justify-center min-h-[44px] px-1.5 hover:text-ink transition-colors"
              >
                Shop
              </Link>
              <Link
                href="/oxford-visitorship"
                className="inline-flex items-center justify-center min-h-[44px] px-1.5 hover:text-ink transition-colors"
              >
                Visitorship
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center min-h-[44px] px-1.5 hover:text-ink transition-colors"
              >
                About
              </Link>
              <Link
                href="/support"
                className="inline-flex items-center justify-center min-h-[44px] px-1.5 hover:text-ink transition-colors"
              >
                Contact
              </Link>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
