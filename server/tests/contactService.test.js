import assert from 'node:assert/strict';
import test from 'node:test';
import { isContactEmailConfigured, sendContactEmail } from '../services/contactService.js';

test('contact email configuration requires a support address and app password', () => {
  assert.equal(isContactEmailConfigured({
    SUPPORT_EMAIL: ' support@example.com ',
    SUPPORT_EMAIL_PASS: 'app-password',
  }), true);
  assert.equal(isContactEmailConfigured({
    SUPPORT_EMAIL: 'support@example.com',
    SUPPORT_EMAIL_PASS: '',
  }), false);
  assert.equal(isContactEmailConfigured({
    SUPPORT_EMAIL: 'support@example.com',
    SUPPORT_EMAIL_PASS: '   ',
  }), false);
});

test('contact email is sent to support with sender details set as reply-to', async () => {
  let transportConfig;
  let email;
  const result = await sendContactEmail({
    name: 'A User',
    email: 'user@example.com',
    subject: 'Feedback',
    message: 'A message for support.',
  }, {
    env: {
      SUPPORT_EMAIL: 'support@example.com',
      SUPPORT_EMAIL_PASS: ' test-app-password ',
    },
    createTransport(config) {
      transportConfig = config;
      return {
        async sendMail(mail) {
          email = mail;
          return { messageId: 'test-message-id' };
        },
      };
    },
  });

  assert.equal(transportConfig.host, 'smtp.gmail.com');
  assert.equal(transportConfig.port, 465);
  assert.equal(transportConfig.secure, true);
  assert.equal(transportConfig.auth.user, 'support@example.com');
  assert.equal(transportConfig.auth.pass, 'test-app-password');
  assert.deepEqual(email.replyTo, { name: 'A User', address: 'user@example.com' });
  assert.equal(email.to, 'support@example.com');
  assert.match(email.text, /A message for support\./);
  assert.equal(result.messageId, 'test-message-id');
});

test('contact email refuses to send without backend credentials', async () => {
  await assert.rejects(
    sendContactEmail({
      name: 'A User',
      email: 'user@example.com',
      subject: 'Feedback',
      message: 'A message for support.',
    }, { env: {}, createTransport() { throw new Error('must not create transport'); } }),
    /Contact email is not configured/,
  );
});
