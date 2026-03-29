/**
 * Email Service Stub
 * 
 * This service currently logs to the console.
 * You can easily swap this for Resend or Nodemailer in the future.
 */

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail({ to, subject, text, html }: EmailOptions) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log("-----------------------------------------");
  console.log(`📧 EMAIL SENT TO: ${to}`);
  console.log(`📝 SUBJECT: ${subject}`);
  console.log(`📄 CONTENT: ${text}`);
  console.log("-----------------------------------------");

  return { success: true, messageId: `stub-${Date.now()}` };
}

/**
 * High-level helper for notification emails
 */
export async function sendNotificationEmail(userEmail: string, title: string, message: string) {
  if (!userEmail) return;

  const plainMessage = message.replace(/\*\*(.*?)\*\*/g, '$1');

  return sendEmail({
    to: userEmail,
    subject: `[Flowlo] ${title}`,
    text: `${plainMessage}\n\nView it on Flowlo: ${process.env.NEXTAUTH_URL || 'http://localhost:3000'}`,
    html: `
      <div style="font-family: sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #3b82f6;">${title}</h2>
        <p>${message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
        <a href="${process.env.NEXTAUTH_URL || 'http://localhost:3000'}" 
           style="background: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">
           Open Flowlo
        </a>
      </div>
    `
  });
}
