"use client";

import { AuthenticateWithRedirectCallback } from "@clerk/clerk-react";
import { Loader2 } from "lucide-react";

export default function SSOCallbackPage() {
  return (
    <div className="min-h-[100dvh] bg-paper flex flex-col items-center justify-center px-6 text-center">
      <Loader2 className="w-8 h-8 animate-spin text-ink mb-4" />
      <p className="font-serif text-lg text-ink">Completing sign-in…</p>
      <AuthenticateWithRedirectCallback
        signInFallbackRedirectUrl="/dashboard"
        signUpForceRedirectUrl="/onboarding"
      />
    </div>
  );
}
