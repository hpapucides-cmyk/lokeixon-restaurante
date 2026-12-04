import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { LocationMap } from '../components/LocationMap';

export const ContactPage: React.FC = () => {
  const { settings, submitContactMessage } = useRestaurant();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const whatsappClean = settings.whatsapp.replace(/\D/g, '') || '258862334503';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 5) {
      setErrorMsg('Por favor, preencha nome, email válido e a sua mensagem.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, phone, subject: subject || 'Contacto Geral', message });
      setSent(true);
    } catch {
      setErrorMsg('Não foi possível enviar a mensagem. Tente pelo WhatsApp ou telefone.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
          Encomendas, Eventos &amp; Informações
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
          Contacto &amp; Localização
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Direct Info & Map */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#F5B82E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">{settings.address}</p>
                <p className="text-xs text-slate-400">{settings.addressNote} · {settings.city}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#F5B82E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white font-mono tabular-nums">{settings.phone}</p>
                <p className="text-xs text-slate-400">Encomendas, Delivery &amp; Reservas</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#F5B82E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">{settings.email}</p>
                <p className="text-xs text-slate-400">Eventos corporativos e reservas privadas</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#F5B82E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Horário</p>
                <p className="text-xs text-slate-400">{settings.openingHours}</p>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Conversar no WhatsApp
              </a>
            </div>
          </div>

          <LocationMap heightClass="h-[340px]" />
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-6">
          {sent ? (
            <div className="rounded-xl border border-[#F5B82E]/40 bg-[#12161F] p-8 space-y-4">
              <CheckCircle2 className="w-8 h-8 text-[#F5B82E]" />
              <h2 className="font-display text-3xl font-bold uppercase text-white">
                Mensagem Enviada
              </h2>
              <p className="text-sm text-slate-300">
                Obrigado pelo seu contacto, {name}. A gerência do Lokeixon responderá em breve.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setSubject('');
                  setMessage('');
                }}
                className="px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
              >
                Enviar Outra Mensagem
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-white/10 bg-[#12161F] p-6 sm:p-8 space-y-5"
            >
              <h2 className="font-display text-3xl font-bold uppercase text-white">
                Envie-nos uma Mensagem
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Nome *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Telefone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Assunto *</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex: Evento privado, Catering..."
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Mensagem *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-2.5 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p className="text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-4 py-2.5">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'A enviar…' : 'Enviar Mensagem'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
