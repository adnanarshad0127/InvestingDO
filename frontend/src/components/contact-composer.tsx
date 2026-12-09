"use client";

import { useState } from "react";
import { Mail, MessageCircle } from "lucide-react";

const TOPICS = ["A question about a broker", "A bonus or offer", "A mistake on the site", "Delete my data", "Something else"];
const field = "mt-2 w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-emerald";

/**
 * Builds a ready-to-send message and opens WhatsApp or the visitor's email app.
 * Nothing is sent to our servers; the visitor sends it themselves.
 */
export function ContactComposer({ whatsappUrl, email }: { whatsappUrl: string; email: string }) {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");

  const text = `Hello, my name is ${name.trim() || "(your name)"}.\nTopic: ${topic}\n\n${message.trim()}`.trim();

  let waHref = "";
  if (whatsappUrl) {
    try {
      const u = new URL(whatsappUrl);
      u.searchParams.set("text", text);
      waHref = u.toString();
    } catch {
      waHref = "";
    }
  }
  const mailHref = email ? `mailto:${email}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(text)}` : "";
  const ready = name.trim().length >= 2 && message.trim().length >= 5;

  if (!waHref && !mailHref) return null;

  return (
    <div className="rounded-2xl border border-sage-deep bg-white p-7 shadow-soft sm:p-9">
      <h2 className="font-display text-2xl font-bold">Write us a message</h2>
      <p className="mt-1 text-sm text-muted">Fill this in and choose where to send it. Your own app opens with the message ready.</p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="block text-xs font-bold uppercase tracking-wider text-muted">Your name</label>
          <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="c-topic" className="block text-xs font-bold uppercase tracking-wider text-muted">Topic</label>
          <select id="c-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
            {TOPICS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-msg" className="block text-xs font-bold uppercase tracking-wider text-muted">Message</label>
          <textarea id="c-msg" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {waHref && (
          <a href={ready ? waHref : undefined} aria-disabled={!ready} target="_blank" rel="noopener noreferrer"
             className={`inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold ${ready ? "bg-emerald text-forest hover:bg-emerald-dark hover:text-white" : "cursor-not-allowed bg-sage text-muted"}`}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Send on WhatsApp
          </a>
        )}
        {mailHref && (
          <a href={ready ? mailHref : undefined} aria-disabled={!ready}
             className={`inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold ${ready ? "border border-emerald hover:bg-emerald hover:text-forest" : "cursor-not-allowed border border-line text-muted"}`}>
            <Mail className="h-4 w-4" aria-hidden="true" /> Send by email
          </a>
        )}
      </div>
      {!ready && <p className="mt-3 text-xs text-muted">Add your name and a short message to enable the buttons.</p>}
    </div>
  );
}
