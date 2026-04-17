import nodemailer from 'nodemailer';

import CONFIG from '../config';

type SendMailInput = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

export const sendMail = async ({ to, subject, text, html }: SendMailInput) => {
  const hasAuth =
    CONFIG.smtpAuthUser.trim().length > 0 &&
    CONFIG.smtpAuthPass.trim().length > 0;

  const transporter = nodemailer.createTransport({
    host: CONFIG.smtpHost,
    port: CONFIG.smtpPort,
    secure: false,
    ...(hasAuth
      ? {
          auth: {
            user: CONFIG.smtpAuthUser,
            pass: CONFIG.smtpAuthPass,
          },
        }
      : {
          jsonTransport: true,
        }),
  });

  await transporter.sendMail({
    from: CONFIG.senderEmail,
    to,
    subject,
    text,
    html,
  });
};
