import nodemailer from 'nodemailer';

export function isContactEmailConfigured(env = process.env) {
  return Boolean(env.SUPPORT_EMAIL?.trim() && env.SUPPORT_EMAIL_PASS?.trim());
}

export async function sendContactEmail(
  { name, email, subject, message },
  { env = process.env, createTransport = nodemailer.createTransport } = {},
) {
  const supportEmail = env.SUPPORT_EMAIL?.trim();
  const supportPassword = env.SUPPORT_EMAIL_PASS?.replace(/\s/g, '');
  if (!supportEmail || !supportPassword) {
    throw new Error('Contact email is not configured.');
  }

  const transporter = createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: supportEmail,
      pass: supportPassword,
    },
  });

  return transporter.sendMail({
    from: { name: 'Vox Studio', address: supportEmail },
    to: supportEmail,
    replyTo: { name, address: email },
    subject: `Vox Studio contact: ${subject}`,
    text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
  });
}
