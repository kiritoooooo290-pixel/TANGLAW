import { Resend } from "resend";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ error: "This endpoint is available only in development." }, { status: 404 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.RESEND_TEST_EMAIL;
  if (!apiKey || !recipient) {
    return Response.json(
      { error: "Set RESEND_API_KEY and RESEND_TEST_EMAIL in .env.local before testing." },
      { status: 500 },
    );
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: "dEEvelop Learning <onboarding@resend.dev>",
    to: [recipient],
    subject: "Resend test",
    html: "<p>It works! Email is set up.</p>",
  });

  if (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }

  return Response.json({ id: data.id });
}
