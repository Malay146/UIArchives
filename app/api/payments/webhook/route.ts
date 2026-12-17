import { env } from "@/lib/server/env";
import { getPayment, verifyWebhook } from "@/lib/server/dodo";
import { fulfil } from "@/lib/server/fulfil";

/**
 * Dodo Payments webhook. Only a correctly signed event is trusted, each event
 * is handled once, and the payment is re-read from Dodo's API before acting.
 */
export async function POST(req: Request) {
  const body = await req.text();
  const event = await verifyWebhook(req, body);
  if (!event) return new Response("Invalid signature", { status: 401 });

  const seen = await env.DB.prepare("SELECT 1 FROM webhook_events WHERE id = ?").bind(event.id).first();
  if (seen) return new Response("Already handled");

  if (event.type === "payment.succeeded") {
    const id = String(event.data.payment_id ?? "");
    const payment = id ? await getPayment(id).catch(() => null) : null;
    // No payment yet: answer with an error so Dodo retries later.
    if (!payment) return new Response("Payment not found", { status: 503 });
    await fulfil(payment);
  }
  // Recorded only after it's handled, so a failure is retried by Dodo.
  await env.DB.prepare("INSERT INTO webhook_events (id, type, received_at) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING")
    .bind(event.id, event.type, Date.now())
    .run();
  return new Response("OK");
}
