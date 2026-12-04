import React, { useState } from 'react';
import { CalendarCheck, CheckCircle2, MessageCircle } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export const ReservationsPage: React.FC = () => {
  const { submitReservation, settings } = useRestaurant();

  const today = new Date().toISOString().split('T')[0];
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('13:00');
  const [guests, setGuests] = useState(2);
  const [seatingPreference, setSeatingPreference] = useState('Salão Principal');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const whatsappClean = settings.whatsapp.replace(/\D/g, '') || '258862334503';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (guestName.trim().length < 2 || guestPhone.trim().length < 6) {
      setErrorMsg('Por favor, informe o seu nome completo e número de telefone.');
      return;
    }

    setSubmitting(true);
    try {
      await submitReservation({
        guestName,
        guestPhone,
        guestEmail,
        date,
        time,
        guests,
        seatingPreference,
        notes,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Não foi possível registar a reserva online. Pode confirmar diretamente via WhatsApp.'
          : 'Erro ao submeter reserva.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappConfirmUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    `Olá ${settings.name}! Solicitei uma reserva para ${guests} pessoa(s) em ${date} às ${time}. Nome: ${guestName} (${guestPhone}). Preferência: ${seatingPreference}.`
  )}`;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
          Salão &amp; Esplanada
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
          Reservas de Mesa
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Garanta o seu lugar para almoços de negócios, jantares em família ou celebrações no
          Lokeixon Restaurante &amp; Bar ({settings.address}).
        </p>
      </div>

      {submitted ? (
        <div className="rounded-xl border border-[#F5B82E]/40 bg-[#12161F] p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#F5B82E]">
            <CheckCircle2 className="w-7 h-7" />
            <h2 className="font-display text-3xl font-bold uppercase text-white">
              Pedido de Reserva Registado
            </h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Obrigado, <strong className="text-white">{guestName}</strong>. Recebemos o seu
            pedido para <strong className="text-white">{guests} pessoa(s)</strong> no dia{' '}
            <strong className="text-white">{date}</strong> às{' '}
            <strong className="text-white">{time}</strong>. A nossa equipa confirmará em breve
            para o contacto {guestPhone}.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={whatsappConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Agilizar Confirmação no WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setNotes('');
              }}
              className="px-5 py-3 border border-white/15 text-xs font-medium text-white rounded-md hover:border-[#F5B82E]"
            >
              Fazer Nova Reserva
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-white/10 bg-[#12161F] p-6 sm:p-8 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Nome Completo *
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Ex: Maria Nhantumbo"
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+258 84 000 0000"
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Email (Opcional)
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="nome@exemplo.com"
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">
                Número de Pessoas *
              </label>
              <input
                type="number"
                min={1}
                max={40}
                required
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm font-mono tabular-nums text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Data *</label>
              <input
                type="date"
                min={today}
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-2">Hora *</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Preferência de Ambiente
            </label>
            <div className="flex flex-wrap gap-2">
              {['Salão Principal', 'Zona de Bar', 'Mesa Reservada / Grupo', 'Esplanada'].map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSeatingPreference(opt)}
                    className={`px-4 py-2 text-xs font-semibold rounded-md border transition-colors ${
                      seatingPreference === opt
                        ? 'border-[#F5B82E] bg-[#F5B82E] text-[#0B0D11]'
                        : 'border-white/15 bg-[#0B0D11] text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Pedidos Especiais / Ocasião
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Aniversário, restrições alimentares, preferência de prato do Menu da Semana..."
              className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-4 py-3 text-sm text-white focus:border-[#F5B82E] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <p className="text-sm text-red-400 bg-red-950/30 border border-red-900/50 rounded-lg px-4 py-3">
              {errorMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
            <p className="text-xs text-slate-400">Horário: {settings.openingHours}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappConfirmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-white/15 text-xs font-medium text-white rounded-md hover:border-[#F5B82E] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#F5B82E]" />
                Reservar no WhatsApp
              </a>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] disabled:opacity-50 transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                {submitting ? 'A registar…' : 'Confirmar Reserva Online'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
