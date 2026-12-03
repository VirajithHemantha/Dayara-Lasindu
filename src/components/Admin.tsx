import React, { useEffect, useState } from 'react';
import { Check, Copy, FileText, Link as LinkIcon, Sparkles } from 'lucide-react';
import { PREFIXES, Prefix, buildGuestLink, buildInviteMessage, getGreeting } from '../guest';

interface Generated {
  link: string;
  greeting: string;
  message: string;
}

const fieldClass =
  'w-full h-12 px-4 rounded-xl border border-[#A3B2E0] bg-[#F0F2FA] text-[#2F3C6E] focus:border-[#4E62A6] focus:ring-1 focus:ring-[#4E62A6] outline-none transition-all';
const labelClass = 'block text-xs font-medium text-[#4E62A6] uppercase tracking-[0.2em] mb-2';

export const Admin: React.FC = () => {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState('');

  // Any edit after generating makes the old link stale, so copying is locked until regenerated.
  useEffect(() => setGenerated(null), [prefix, guestName]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const link = buildGuestLink(window.location.origin, prefix, guestName);
    setGenerated({ link, greeting: getGreeting(prefix, guestName), message: buildInviteMessage(prefix, guestName, link) });
  };

  const copy = async (text: string, note: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(note);
    } catch {
      setToast('Copy failed: select the text and copy it manually');
    }
  };

  return (
    <div className="min-h-screen bg-[#ECEFF9] p-4 sm:p-8 md:p-12 font-sans flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-3xl shadow-xl p-6 sm:p-10 border border-[#A3B2E0]/50">
        <h1 className="text-2xl sm:text-3xl font-serif text-center text-[#2F3C6E]">Invitation Link Generator</h1>
        <p className="text-center text-sm text-[#4E62A6] mt-2 mb-8">Lasindu &amp; Dayara · Wedding</p>

        <form onSubmit={handleGenerate} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div>
              <label htmlFor="prefix" className={labelClass}>Select Prefix</label>
              <select id="prefix" value={prefix} onChange={(e) => setPrefix(e.target.value as Prefix)} className={fieldClass}>
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="guest" className={labelClass}>Guest Name</label>
              <input
                id="guest"
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className={fieldClass}
                autoComplete="off"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!guestName.trim()}
            className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-[#4E62A6] hover:bg-[#2F3C6E] text-white font-medium tracking-wide shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" /> Generate Link
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-[#A3B2E0]/40 space-y-6">
          <div>
            <span className={labelClass}>Greeting Preview</span>
            <p className="min-h-12 px-4 py-3 rounded-xl bg-[#F0F2FA] border border-[#D5DCF2] font-serif text-lg text-[#2F3C6E]">
              {generated ? `${generated.greeting} ❤️` : <span className="text-[#7186C8]/70 text-sm font-sans">Generate a link to preview the greeting</span>}
            </p>
          </div>

          <div>
            <span className={labelClass}>Generated Link</span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                readOnly
                value={generated?.link ?? ''}
                onFocus={(e) => e.target.select()}
                className="flex-1 h-12 px-4 rounded-xl border border-[#D5DCF2] bg-[#F0F2FA] text-[#2F3C6E] text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => generated && copy(generated.link, 'Link copied!')}
                disabled={!generated}
                className="h-12 px-5 flex items-center justify-center gap-2 rounded-xl border border-[#4E62A6] text-[#4E62A6] hover:bg-[#4E62A6] hover:text-white font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#4E62A6]"
              >
                <LinkIcon className="w-4 h-4" /> Copy Link Only
              </button>
            </div>
          </div>

          <div>
            <span className={labelClass}>Full Message</span>
            <textarea
              readOnly
              value={generated?.message ?? ''}
              rows={13}
              className="w-full p-4 rounded-xl border border-[#D5DCF2] bg-[#F0F2FA] text-[#2F3C6E] text-sm outline-none resize-none"
            />
            <button
              type="button"
              onClick={() => generated && copy(generated.message, 'Message copied!')}
              disabled={!generated}
              className="w-full h-12 mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#C9A54C] hover:bg-[#b8933a] text-white font-medium shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FileText className="w-4 h-4" /> Copy Full Message
            </button>
          </div>
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-full bg-[#2F3C6E] text-white text-sm shadow-lg transition-all duration-300 ${toast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}
      >
        {toast.startsWith('Copy failed') ? <Copy className="w-4 h-4" /> : <Check className="w-4 h-4" />} {toast}
      </div>
    </div>
  );
};
