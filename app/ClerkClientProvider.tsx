"use client";

import { ClerkProvider } from "@clerk/clerk-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";

const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function ClerkClientProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  // Detect Capacitor synchronously on client so ClerkProvider initializes with
  // standardBrowser={false} on the very first render (prevents iOS WKWebView
  // third-party cookie drops after Clerk's 60-second JWT refresh).
  const isNativePlatformSync =
    typeof window !== "undefined" && Capacitor.isNativePlatform();
  const [isCapacitor, setIsCapacitor] = useState(isNativePlatformSync);

  // Hide the native splash screen once mounted, or register WebAPK service worker on web
  useEffect(() => {
    const native = Capacitor.isNativePlatform();
    setIsCapacitor(native);
    if (native) {
      SplashScreen.hide().catch(console.warn);
    } else if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <ClerkProvider 
      publishableKey={clerkPubKey!}
      standardBrowser={!isNativePlatformSync}
      routerPush={(to) => router.push(to)}
      routerReplace={(to) => router.replace(to)}
      signUpForceRedirectUrl="/onboarding"
      signInFallbackRedirectUrl="/dashboard"
      appearance={{
        layout: {
          logoImageUrl: "/icon.png", 
          logoPlacement: "inside",
        },
        elements: {
          headerTitle: "Learn Tibetan",
          headerSubtitle: "Sign in to access your scholar's dashboard",
          card: "rounded-none border border-border-strong shadow-xl bg-[#FAF6EC]",
          headerTitle__text: "font-serif text-2xl text-ink",
          formButtonPrimary: "bg-[#FFB600] hover:bg-[#D49700] text-ink font-bold rounded-none shadow-sm transition-colors border-none",
          formFieldInput: "rounded-none border-border-strong focus:border-[#FFB600] focus:ring-[#FFB600]/20 bg-white",
          footerActionLink: "text-ink-light hover:text-ink font-medium transition-colors", 
          // Stage 1 Capacitor safety: hide WebView OAuth buttons inside native Capacitor
          // (Google blocks embedded WebViews with 403 disallowed_useragent) until Stage 2 native login is wired.
          socialButtonsRoot: isCapacitor ? "hidden" : undefined,
          dividerRow: isCapacitor ? "hidden" : undefined,
          socialButtonsBlockButton: isCapacitor
            ? "hidden"
            : "rounded-none border border-border-strong bg-white hover:bg-stone-50 text-ink font-medium transition-colors",
          userButtonAvatarBox: "rounded-full",
        }
      }}
    >
      {children}
    </ClerkProvider>
  );
}