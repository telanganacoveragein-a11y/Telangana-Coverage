export const DEFAULT_WHATSAPP_CHANNEL_URL =
  "https://whatsapp.com/channel/0029Vb8dO8MJ93wYaFZpF53v";

export const DEFAULT_YOUTUBE_CHANNEL_URL =
  "https://www.youtube.com/@TelanganaCoverage";

export const DEFAULT_CONTACT_EMAIL = "telanganacoverage.in@gmail.com";

export const DEFAULT_CONTACT_PHONE = "+91 93902 62194";

export function formatTelHref(phone: string): string {
  const normalized = phone.replace(/[^\d+]/g, "");
  return `tel:${normalized}`;
}
