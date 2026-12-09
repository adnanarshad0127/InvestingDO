/**
 * Social and chat links. A channel with an empty link is hidden everywhere on the site.
 * Fill these in when you have them (see WEBSITE_GUIDE.md, section 18).
 */
export const CHANNEL_URLS = {
  facebook: "https://www.facebook.com/investingdoinfo/",
  telegram: "https://t.me/investingdo",
  x: "https://x.com/Investingdoinfo",
  instagram: "https://www.instagram.com/investingdo/",
  whatsapp: "", // https://wa.me/<country code + number, digits only>  e.g. https://wa.me/923001234567
  tiktok: "",
  youtube: "",
} as const satisfies Record<string, string>;

export type ChannelKey = keyof typeof CHANNEL_URLS;

export const CHANNEL_LABELS: Record<ChannelKey, string> = {
  facebook: "Facebook",
  telegram: "Telegram",
  x: "X",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  tiktok: "TikTok",
  youtube: "YouTube",
};

export function activeChannels(): { key: ChannelKey; label: string; href: string }[] {
  return (Object.keys(CHANNEL_URLS) as ChannelKey[])
    .filter((k) => CHANNEL_URLS[k])
    .map((k) => ({ key: k, label: CHANNEL_LABELS[k], href: CHANNEL_URLS[k] }));
}
