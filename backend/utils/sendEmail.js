import nodemailer from 'nodemailer';

export async function sendEmail({ to, subject, text, htmlContent }) {
  if (process.env.EMAIL_NOTIF !== 'true') return;

  if (!to) {
    console.error('sendEmail error: "to" field is missing or empty.');
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  try {
    await transporter.verify();
    console.log('SMTP connection verified.');
  } catch (verifyError) {
    console.error('SMTP verification failed:', verifyError);
    return;
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html: htmlContent || `<p>${text}</p>`,
    });
    console.log('Email sent:', info.response);
  } catch (sendError) {
    console.error('sendMail error:', sendError);
  }
}
