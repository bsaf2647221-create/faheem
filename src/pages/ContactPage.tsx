import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ContactPage() {
  useDocumentTitle('Contact');
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and a message of at least 10 characters.');
      return;
    }
    setError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-[#EBD8C3] bg-[#FFF5E9]/40 px-4 py-3 text-sm text-[#54352F] placeholder:text-[#7C5B54]/60 focus:border-[#54352F] focus:bg-white focus:outline-none';

  return (
    <div className="bg-[#FFF5E9] py-12 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-[#54352F] sm:text-5xl">
            Get in Touch
          </h1>
          <p className="mt-3 text-base text-[#7C5B54]">
            Questions about flavours, party tubs, or custom events? Send us a note and our team will reply promptly.
          </p>
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-3xl bg-white p-7 shadow-sm shadow-[#54352F]/6 lg:col-span-5">
            <h2 className="font-display text-2xl font-semibold text-[#54352F]">Visit {settings.businessName}</h2>
            <ul className="space-y-5 text-sm text-[#7C5B54]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F68F9C]" />
                <div>
                  <p className="font-semibold text-[#54352F]">Studio Address</p>
                  <p>{settings.address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#FFD54F]" />
                <div>
                  <p className="font-semibold text-[#54352F]">Opening Hours</p>
                  <p>{settings.hours}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#75DCCB]" />
                <div>
                  <p className="font-semibold text-[#54352F]">Phone</p>
                  <p>{settings.phone}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#54352F]" />
                <div>
                  <p className="font-semibold text-[#54352F]">Email</p>
                  <p>{settings.email}</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl bg-white p-7 shadow-sm shadow-[#54352F]/6 sm:p-8 lg:col-span-7">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#75DCCB]/30 text-[#0F766E]">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h2 className="mt-4 font-display text-2xl font-semibold text-[#54352F]">Message sent</h2>
                <p className="mt-2 text-sm text-[#7C5B54]">
                  Thanks for reaching out to {settings.businessName}. We&apos;ll get back to you soon.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 inline-flex min-h-10 items-center rounded-full border border-[#EBD8C3] px-5 py-2 text-sm font-medium text-[#54352F] hover:bg-[#FFF5E9]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <h2 className="font-display text-2xl font-semibold text-[#54352F]">Send a Message</h2>

                {error ? (
                  <p className="rounded-xl bg-[#F68F9C]/20 px-4 py-2.5 text-sm text-[#9F1239]">{error}</p>
                ) : null}

                <div>
                  <label htmlFor="contactName" className="block text-sm font-medium text-[#54352F]">
                    Your Name
                  </label>
                  <input
                    id="contactName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="contactEmail" className="block text-sm font-medium text-[#54352F]">
                    Email Address
                  </label>
                  <input
                    id="contactEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="contactMessage" className="block text-sm font-medium text-[#54352F]">
                    Message
                  </label>
                  <textarea
                    id="contactMessage"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us how we can help..."
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-full bg-[#54352F] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
