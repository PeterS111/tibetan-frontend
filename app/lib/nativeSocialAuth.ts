// app/lib/nativeSocialAuth.ts
// Native Capacitor 8 Google & Apple Sign-In -> Clerk Production Sign-In Ticket bridge.
// Dynamically imports @capgo/capacitor-social-login so web bundles never load native code.

const GOOGLE_WEB_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  "547077621528-h9a9ufebdfflhbie7u6lrr3cicp26mct.apps.googleusercontent.com";

const GOOGLE_IOS_CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_IOS_CLIENT_ID ||
  "547077621528-sb5lttlknqrc7vfdchhbmi5a1rdcueq6.apps.googleusercontent.com";

let socialInitialized = false;

export type NativeSocialProvider = "google" | "apple";

export interface NativeSocialTicketResult {
  ticket: string;
  isNewUser: boolean;
}

export async function requestNativeSocialTicket(
  provider: NativeSocialProvider
): Promise<NativeSocialTicketResult> {
  const { SocialLogin } = await import("@capgo/capacitor-social-login");

  if (!socialInitialized) {
    await SocialLogin.initialize({
      google: {
        webClientId: GOOGLE_WEB_CLIENT_ID,
        iOSClientId: GOOGLE_IOS_CLIENT_ID,
        iOSServerClientId: GOOGLE_WEB_CLIENT_ID,
      },
      apple: {
        clientId: "com.learntibetan.app",
      },
    });
    socialInitialized = true;
  }

  let idToken = "";
  let firstName = "";
  let lastName = "";

  if (provider === "google") {
    const res = await SocialLogin.login({
      provider: "google",
      options: { scopes: ["email", "profile"] },
    });
    const result = res?.result as Record<string, any> | undefined;
    idToken = String(result?.idToken || "").trim();
    firstName = String(result?.profile?.givenName || "").trim();
    lastName = String(result?.profile?.familyName || "").trim();
  } else {
    const res = await SocialLogin.login({
      provider: "apple",
      options: { scopes: ["email", "name"] },
    });
    const result = res?.result as Record<string, any> | undefined;
    idToken = String(result?.idToken || "").trim();
    firstName = String(result?.profile?.givenName || "").trim();
    lastName = String(result?.profile?.familyName || "").trim();
  }

  if (!idToken) {
    throw new Error("Sign-in was cancelled or did not return an identity token.");
  }

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
  const resp = await fetch(`${apiBase}/api/auth/native-social`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider,
      id_token: idToken,
      first_name: firstName,
      last_name: lastName,
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data?.ticket) {
    throw new Error(data?.error || `Sign-in failed (${resp.status}).`);
  }

  return {
    ticket: String(data.ticket),
    isNewUser: Boolean(data.is_new_user),
  };
}
