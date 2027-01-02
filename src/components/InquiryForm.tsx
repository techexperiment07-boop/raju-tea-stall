import React, { useState } from 'react';
import { Check, Copy, MessageSquare, Send } from 'lucide-react';
import { SHOP_FACTS } from '../data/stallData';

interface InquiryFormProps {
  onNotify: (msg: string) => void;
}

/**
 * Honest client-side inquiry composer — no fake backend claiming messages were emailed.
 * Formats the visitor's message so they can send via SMS or copy directly before calling.
 */
export const InquiryForm: React.FC<InquiryFormProps> = ({ onNotify }) => {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Morning Visit / Directions');
  const [message, setMessage] = useState('');
  const [submittedText, setSubmittedText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMsg = message.trim();
    if (!cleanName || !cleanMsg) {
      onNotify('Please enter your name and a short message.');
      return;
    }
    const drafted = `Namaste Raju ji, this is ${cleanName} (${topic}). ${cleanMsg}`;
    setSubmittedText(drafted);
    onNotify('Inquiry message drafted — send via SMS or copy to share.');
  };

  const handleCopyDraft = async () => {
    if (!submittedText) return;
    try {
      await navigator.clipboard.writeText(submittedText);
      setCopied(true);
      onNotify('Drafted message copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onNotify('Copy unavailable — please select the text manually.');
    }
  };

  const smsHref = submittedText
    ? `sms:+91${SHOP_FACTS.phoneRaw}?body=${encodeURIComponent(submittedText)}`
    : undefined;
  const waHref = submittedText
    ? `${SHOP_FACTS.whatsappUrl}?text=${encodeURIComponent(submittedText)}`
    : undefined;

  return (
    <form className="inquiry-form" onSubmit={handleSubmit} noValidate>
      <div className="inquiry-header">
        <MessageSquare size={16} color="#e8a75a" />
        <span>Draft a quick message for {SHOP_FACTS.name}</span>
      </div>

      <div className="inquiry-row">
        <label className="form-field">
          <span>Your Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Arjun"
            autoComplete="name"
            required
          />
        </label>

        <label className="form-field">
          <span>Topic</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option>Morning Visit / Directions</option>
            <option>Group / Bulk Chai Order</option>
            <option>Daily Timings &amp; Menu</option>
            <option>General Question</option>
          </select>
        </label>
      </div>

      <label className="form-field">
        <span>Message</span>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about opening hours, exact street landmark, or daily chai availability..."
          required
        />
      </label>

      <div className="inquiry-actions">
        <button type="submit" className="btn-primary inquiry-submit">
          <Send size={15} />
          <span>Prepare Message</span>
        </button>
        {submittedText && (
          <>
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              <span>Send on WhatsApp</span>
            </a>
            <a href={smsHref} className="btn-secondary">
              <span>Open in SMS</span>
            </a>
            <button type="button" className="btn-secondary" onClick={handleCopyDraft}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
          </>
        )}
      </div>

      {submittedText && (
        <div className="draft-preview" role="status">
          <span className="draft-label">Ready to send to {SHOP_FACTS.phoneDisplay}:</span>
          <p>{submittedText}</p>
        </div>
      )}
    </form>
  );
};
