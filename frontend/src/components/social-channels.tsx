import { MessageCircle, Send } from "lucide-react";
import { activeChannels, type ChannelKey } from "@/config/channels";
import { Facebook, Instagram, Tiktok, XTwitter, Youtube } from "./channel-icons";
import { cn } from "@/lib/utils";

export const CHANNEL_ICONS: Record<ChannelKey, React.ComponentType<{ className?: string }>> = {
  facebook: Facebook,
  telegram: Send,
  x: XTwitter,
  instagram: Instagram,
  whatsapp: MessageCircle,
  tiktok: Tiktok,
  youtube: Youtube,
};

/** Round icon buttons for every channel that has a link. Renders nothing when none are set. */
export function SocialChannels({ className }: { className?: string }) {
  const channels = activeChannels();
  if (!channels.length) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-3", className)}>
      {channels.map(({ key, label, href }) => {
        const Icon = CHANNEL_ICONS[key];
        return (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="grid h-12 w-12 place-items-center rounded-full bg-white text-forest transition-colors hover:bg-emerald"
            >
              <Icon className="h-5 w-5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
