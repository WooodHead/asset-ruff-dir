import { useState } from "react";
import type { SiteLocale } from "../lib/i18n-prefix-seo";
import { getMessages } from "../lib/i18n";
import { trackEvent } from "../lib/telemetry";

export default function FeedbackModal({ locale, onClose }: { locale: SiteLocale; onClose: () => void }) {
  const m = getMessages(locale);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<"bug" | "feature_request" | "usability" | "other">("other");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "err">("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 5) return;
    setState("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), message: message.trim(), email: email.trim(), locale, category, website: "" }),
      });
      if (!res.ok) throw new Error("failed");
      trackEvent("feedback_sent", category);
      setState("sent");
    } catch {
      setState("err");
    }
  }

  return (
    <div className="ar-modal-backdrop" role="dialog" aria-modal="true" aria-label={m.feedbackTitle} onClick={onClose}>
      <div className="ar-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ fontSize: 18 }}>{m.feedbackTitle}</h3>
          <button type="button" className="ar-btn ar-btn-outline ar-btn-sm" onClick={onClose}>×</button>
        </div>
        {state === "sent" ? (
          <p style={{ color: "var(--ar-accent)", fontWeight: 600 }}>{m.feedbackSent}</p>
        ) : (
          <form className="ar-form" onSubmit={onSubmit}>
            <div className="ar-field">
              <label htmlFor="fb-cat">Type</label>
              <select id="fb-cat" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
                <option value="other">General / Pricing fix</option>
                <option value="bug">Bug</option>
                <option value="feature_request">Missing platform</option>
                <option value="usability">Usability</option>
              </select>
            </div>
            <div className="ar-field">
              <label htmlFor="fb-msg">Message</label>
              <textarea id="fb-msg" rows={4} required minLength={5} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>
            <div className="ar-field">
              <label htmlFor="fb-email">Email (optional)</label>
              <input id="fb-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {state === "err" && <p style={{ color: "var(--ar-warn)", margin: 0, fontSize: 13 }}>Could not send right now.</p>}
            <button type="submit" className="ar-btn ar-btn-primary" disabled={state === "sending"}>{m.feedbackSend}</button>
          </form>
        )}
      </div>
    </div>
  );
}
