import { env } from "./env";

/**
 * Dodo Payments over plain fetch. A dodo_test_ key talks to the test API and
 * a dodo_live_ key to the live one, so the same code runs locally and live.
 * Fulfilment trusts only what Dodo itself says: a webhook with a valid
 * signature, or a payment fetched from the API by id.
 */
const base = () => (env.DODO_API_KEY?.startsWith("dodo_live_") ? "https://live.dodopayments.com" : "https://test.dodopayments.com");

export const paymentsEnabled = () => !!env.DODO_API_KEY;

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!env.DODO_API_KEY) throw new Error("Payments aren't set up yet.");
  const res = await fetch(`${base()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.DODO_API_KEY}`, "Content-Type": "application/json", ...init.headers },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Dodo ${res.status}: ${text.slice(0, 200)}`);
  return (text ? JSON.parse(text) : {}) as T;
}

export type Metadata = Record<string, string>;

/** A hosted checkout for one product. Returns where to send the buyer. */
export async function createCheckout(input: {
  productId: string;
  email: string;
  name: string;
  returnUrl: string;
  /** Where the checkout's back arrow goes. */
  cancelUrl?: string;
  metadata: Metadata;
}): Promise<{ url: string; sessionId: string }> {
  const r = await call<{ session_id: string; checkout_url: string | null }>("/checkouts", {
    method: "POST",
    body: JSON.stringify({
      product_cart: [{ product_id: input.productId, quantity: 1 }],
      customer: { email: input.email, name: input.name },
      return_url: input.returnUrl,
      ...(input.cancelUrl ? { cancel_url: input.cancelUrl } : {}),
      metadata: input.metadata,
    }),
  });
  if (!r.checkout_url) throw new Error("Dodo returned no checkout link.");
  return { url: r.checkout_url, sessionId: r.session_id };
}

export type Payment = {
  payment_id: string;
  status: string | null;
  total_amount: number;
  currency: string;
  metadata: Metadata;
  checkout_session_id?: string | null;
  customer?: { email?: string; name?: string };
  tax?: number | null;
  settlement_amount?: number | null;
  settlement_tax?: number | null;
  settlement_currency?: string | null;
};

/**
 * What the buyer paid, in US cents and before tax. Checkout may show local
 * currency (₹ in India), so total_amount isn't always dollars; the settlement
 * amount is what reaches us, in USD.
 */
export function usdCents(p: Payment): number {
  if (p.settlement_currency === "USD" && typeof p.settlement_amount === "number") return p.settlement_amount - (p.settlement_tax ?? 0);
  if (p.currency === "USD") return p.total_amount - (p.tax ?? 0);
  return 0;
}

export const getPayment = (id: string) => call<Payment>(`/payments/${encodeURIComponent(id)}`);

/** Full refund of a payment. */
export const refund = (paymentId: string, reason: string) =>
  call<{ refund_id: string; status: string }>("/refunds", { method: "POST", body: JSON.stringify({ payment_id: paymentId, reason }) });

/* ---------- Webhooks (Standard Webhooks) ---------- */

const b64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

function constantEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Check a webhook's signature: HMAC-SHA256 over "id.timestamp.body" with the
 * base64 secret after "whsec_", within 5 minutes. Returns the parsed event,
 * or null if anything is off.
 */
export async function verifyWebhook(req: Request, body: string): Promise<{ id: string; type: string; data: Record<string, unknown> } | null> {
  const secret = env.DODO_WEBHOOK_SECRET;
  const id = req.headers.get("webhook-id");
  const ts = req.headers.get("webhook-timestamp");
  const sigs = req.headers.get("webhook-signature");
  if (!secret || !id || !ts || !sigs) return null;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return null;

  const key = await crypto.subtle.importKey("raw", unb64(secret.replace(/^whsec_/, "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = b64(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`)));
  const ok = sigs.split(" ").some((s) => {
    const [version, sig] = s.split(",");
    return version === "v1" && !!sig && constantEqual(sig, expected);
  });
  if (!ok) return null;
  try {
    const event = JSON.parse(body) as { type: string; data: Record<string, unknown> };
    return { id, type: event.type, data: event.data ?? {} };
  } catch {
    return null;
  }
}
