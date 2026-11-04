import { Resend } from "resend";
import { env } from "@/configs/env";

type Email = { to: string; subject: string; text: string };

/** Sends real emails only in production. In development, it prints them. */
export async function sendEmail({ to, subject, text }: Email) {
  if (process.env.NODE_ENV !== "production") {
    console.log(`\nEmail to ${to}\n${subject}\n${text}\n`);
    return;
  }

  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: env.EMAIL_SENDER,
    to,
    subject,
    text,
  });
  if (error) throw new Error(`Could not send the email: ${error.message}`);
}
