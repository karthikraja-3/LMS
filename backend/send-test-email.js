import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });

import { sendEmail, isEmailConfigured } from './src/utils/mailer.js';

(async () => {
  if (!isEmailConfigured()) {
    console.error('SMTP not configured. Check backend/.env');
    process.exit(1);
  }

  const recipient = process.env.SMTP_USER;
  const res = await sendEmail({
    to: recipient,
    subject: 'Gmail SMTP test',
    text: 'Hello — this is a test email sent to your SMTP account.',
  });

  console.log(res);
})();
