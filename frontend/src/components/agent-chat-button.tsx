import { MessageCircle } from "lucide-react";
import { CHANNEL_URLS } from "@/config/channels";

/** Floating "Chat with an agent" button. Appears on every public page once a WhatsApp link is set in config/channels.ts. */
export function AgentChatButton() {
  const href = CHANNEL_URLS.whatsapp;
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-agent-chat
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald px-5 py-3.5 text-sm font-bold text-forest shadow-lift transition-colors hover:bg-emerald-dark hover:text-white"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">Chat with an agent</span>
      <span className="sr-only sm:hidden">Chat with an agent on WhatsApp</span>
    </a>
  );
}
