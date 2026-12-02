// Contact details are assembled at click time instead of being written into the page,
// so the address never appears in the rendered HTML or as a plain string that
// scrapers and spam bots look for. A human click opens their mail app as normal.
const EMAIL_PARTS = ['piashm03', 'gmail.com'];
const WHATSAPP_NUMBER = '966562677858';

export const getEmail = (override?: string) => (override && override.includes('@') ? override : EMAIL_PARTS.join('@'));

export function openMail(override?: string, subject = 'Hello Piash') {
  window.location.href = `mailto:${getEmail(override)}?subject=${encodeURIComponent(subject)}`;
}

export const whatsappUrl = (text = "Hi Piash, I found your portfolio and would like to connect.") =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
