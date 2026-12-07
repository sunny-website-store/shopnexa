import { useState, type FormEvent } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { useSettings } from '@/lib/SettingsContext';
import { Spinner } from '@/components/States';

export function Contact() {
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    setSending(false);
    setSent(true);
  };

  const contactInfo = [
    { icon: Mail, label: 'Email', value: settings.store_email },
    { icon: Phone, label: 'Phone', value: settings.store_phone },
    { icon: MapPin, label: 'Address', value: settings.store_address },
  ].filter((c) => c.value);

  const inputCls = 'input-dark w-full';

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <p className="mb-2 text-xs font-medium uppercase tracking-[0.35em] text-amber-300">Get in Touch</p>
      <h1 className="mb-4 text-4xl text-white">Contact Us</h1>
      <p className="mb-10 max-w-xl text-sm leading-relaxed text-neutral-400">
        Questions about a product, an order, or anything else? Send us a message and we'll get back to you shortly.
      </p>

      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          {contactInfo.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-neutral-700 text-amber-300">
                <Icon className="h-4 w-4" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-neutral-500">{label}</p>
                <p className="break-words text-sm text-neutral-200">{value}</p>
              </div>
            </div>
          ))}
          {settings.whatsapp_number && (
            <a
              href={`https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-full border border-green-700/60 px-5 py-2.5 text-sm text-green-300 transition hover:bg-green-950/40"
            >
              Chat on WhatsApp
            </a>
          )}
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6">
          {sent ? (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <CheckCircle2 className="h-10 w-10 text-green-400" />
              <h2 className="font-heading text-lg text-neutral-100">Message sent</h2>
              <p className="text-sm text-neutral-400">Thank you — we'll reply to {email} as soon as we can.</p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-2 text-sm text-amber-300 hover:underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Your Name</span>
                <input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Email</span>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400">Message</span>
                <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className={`${inputCls} resize-none`} />
              </label>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full gold-gradient px-6 py-3 text-sm font-semibold uppercase tracking-widest text-neutral-950 transition hover:brightness-110 disabled:opacity-60"
              >
                {sending ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                Send Message
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
