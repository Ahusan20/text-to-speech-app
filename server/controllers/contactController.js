import { isContactEmailConfigured, sendContactEmail } from '../services/contactService.js';

export async function submitContactMessage(req, res) {
  if (!isContactEmailConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'The contact form is temporarily unavailable. Please try again later.',
    });
  }

  try {
    await sendContactEmail(req.contactMessage);
    return res.status(200).json({
      success: true,
      message: 'Your message has been sent. Thank you for getting in touch.',
    });
  } catch (error) {
    console.error('Contact email delivery failed:', error.code || error.name || 'Unknown error');
    return res.status(503).json({
      success: false,
      message: 'We could not send your message. Please try again later.',
    });
  }
}
