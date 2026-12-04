import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Clock,
  Flame,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { UnifiedMenuSection } from '../components/UnifiedMenuSection';
import { LocationMap } from '../components/LocationMap';
import { ASSET_BAR_VIDEO, ASSET_CULINARY_VIDEO, ASSET_MENU_POSTER } from '../data/lokeixonSeed';

export const HomePage: React.FC = () => {
  const { settings, testimonials, media, navigate } = useRestaurant();
  const [posterModalOpen, setPosterModalOpen] = useState(false);

  const whatsappClean = settings.whatsapp.replace(/\D/g, '') || '258862334503';
  const videos = media.filter((m) => m.type === 'video');
  const heroVideoUrl = settings.heroVideoUrl || videos[0]?.url || ASSET_CULINARY_VIDEO;
  const barVideoUrl = videos[1]?.url || ASSET_BAR_VIDEO;

  const scrollToMenu = () => {
    const el = document.getElementById('menu-lokeixon');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#0B0D11] text-white">
      {/* Slim Optional Promotional Bar */}
      {settings.promoBannerActive && settings.promoBannerText && (
        <div className="border-b border-white/10 bg-[#DC2626] px-4 py-2 text-center text-xs font-semibold uppercase tracking-wider text-white">
          <span>{settings.promoBannerText}</span>
        </div>
      )}

      {/* 1. FULL-SCREEN CINEMATIC VIDEO HERO */}
      <section className="relative min-h-[calc(100vh-4rem)] flex items-end pb-14 pt-20 sm:pb-20 overflow-hidden border-b border-white/10 bg-[#0B0D11]">
        <video
          key={heroVideoUrl}
          autoPlay
          muted
          loop
          playsInline
          poster={ASSET_MENU_POSTER}
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src={heroVideoUrl} type="video/mp4" />
        </video>

        {/* Measured luxury dark scrim preserving video vibrancy while guaranteeing crisp readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11] via-[#0B0D11]/55 to-[#0B0D11]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D11]/85 via-[#0B0D11]/35 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl space-y-5"
            >
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#F5B82E]">
                Atendimento 5 Estrelas · {settings.address} · {settings.city}
              </p>

              <h1 className="font-display text-5xl sm:text-7xl lg:text-[5.25rem] font-bold uppercase leading-[0.94] tracking-tight text-balance">
                <span className="block text-white">NA BRASA, &amp;</span>
                <span className="block text-[#F5B82E]">FEITO PARA SI AMAR.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed">
                {settings.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-3">
                <button
                  type="button"
                  onClick={scrollToMenu}
                  className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#DC2626] text-white font-display text-sm font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0 shadow-xl shadow-black/40"
                >
                  Ver Cardápio &amp; Escolher Prato
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('reservations')}
                  className="inline-flex items-center gap-2 px-6 py-4 border border-white/25 bg-[#0B0D11]/70 backdrop-blur-md text-white font-display text-sm font-bold uppercase tracking-wider rounded-md hover:border-[#F5B82E] hover:text-[#F5B82E] transition-colors whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-4 h-4 text-[#F5B82E]" />
                  Reservar Mesa
                </button>

                <a
                  href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                    `Olá ${settings.name}, gostaria de fazer uma encomenda ou reserva.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-white hover:text-[#F5B82E] transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-[#F5B82E]" />
                  <span className="font-mono tabular-nums">{settings.phone}</span>
                </a>
              </div>
            </motion.div>

            {/* Official Poster Preview Trigger */}
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setPosterModalOpen(true)}
                className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-[#12161F]/90 backdrop-blur-md p-2.5 pr-4 hover:border-[#F5B82E] transition-colors text-left"
              >
                <img
                  src={ASSET_MENU_POSTER}
                  alt="Cartaz Menu da Semana Lokeixon"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-lg object-cover border border-white/10"
                />
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-[#F5B82E]">
                    Cartaz Oficial
                  </p>
                  <p className="text-xs text-slate-300">Ver Menu Completo</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ONE COMPACT UNIFIED MENU */}
      <UnifiedMenuSection id="menu-lokeixon" />

      {/* 3. 5-STAR HOSPITALITY, BAR & ATMOSPHERE BAND */}
      <section className="py-16 lg:py-20 bg-[#F5B82E] text-[#0B0D11] border-b border-black/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="card-3d-tilt relative overflow-hidden rounded-2xl bg-[#0B0D11] border-4 border-[#0B0D11] shadow-2xl">
                <div className="aspect-[4/3] w-full bg-black">
                  <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    poster={ASSET_MENU_POSTER}
                    className="h-full w-full object-cover"
                  >
                    <source src={barVideoUrl} type="video/mp4" />
                  </video>
                </div>
                <div className="bg-[#0B0D11] px-5 py-4 flex items-center justify-between gap-4 text-white">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F5B82E]">
                      Serviço de Salão &amp; Bar
                    </p>
                    <p className="font-display text-2xl font-bold uppercase">
                      Hospitalidade 5 Estrelas em Maputo
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-[#F5B82E] shrink-0" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0D11]">
                <Flame className="w-4 h-4 text-[#DC2626]" />
                <span>Experiência Gastronómica Completa</span>
              </div>

              <h2 className="font-display text-5xl sm:text-6xl font-bold uppercase leading-[0.95] text-balance">
                <span className="block text-[#0B0D11]">SERVIÇO DE</span>
                <span className="block text-[#DC2626]">5 ESTRELAS NA MESA E NO BAR</span>
              </h2>

              <p className="text-base text-[#0B0D11]/85 leading-relaxed max-w-xl">
                Cada prato sai da cozinha no ponto exato e é acompanhado por bebidas bem geladas,
                equipa dedicada e reserva prioritária de mesa.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="rounded-xl bg-[#0B0D11]/10 p-4 border border-[#0B0D11]/15">
                  <UtensilsCrossed className="w-5 h-5 text-[#DC2626] mb-2" />
                  <h3 className="font-display text-lg font-bold uppercase text-[#0B0D11]">
                    Feito na Hora
                  </h3>
                  <p className="text-xs text-[#0B0D11]/80 mt-1 leading-relaxed">
                    Grelhados no carvão, mariscos frescos e receitas preparadas a cada pedido.
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0D11]/10 p-4 border border-[#0B0D11]/15">
                  <Clock className="w-5 h-5 text-[#DC2626] mb-2" />
                  <h3 className="font-display text-lg font-bold uppercase text-[#0B0D11]">
                    Salão, Bar &amp; Delivery
                  </h3>
                  <p className="text-xs text-[#0B0D11]/80 mt-1 leading-relaxed">
                    Atendimento rápido no salão ou encomenda direta com acompanhamento pelo WhatsApp.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('reservations')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#DC2626] text-white font-display text-sm font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors shadow-lg"
                >
                  Reservar Mesa Agora
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('gallery')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0B0D11] text-white font-display text-sm font-bold uppercase tracking-wider rounded-md hover:bg-[#1E2430] transition-colors"
                >
                  Ver Galeria de Vídeos
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CUSTOMER TESTIMONIALS */}
      <section className="py-16 border-b border-white/10 bg-[#0F131A]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
              Excelência Comprovada
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
              O Que Dizem os Nossos Convidados
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#141923] p-6"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-[#F5B82E] mb-4"
                    aria-label={`${t.rating} de 5 estrelas`}
                  >
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">“{t.quote}”</p>
                </div>
                <footer className="mt-6 pt-4 border-t border-white/10">
                  <p className="text-sm font-semibold text-white">{t.authorName}</p>
                  <p className="text-xs text-slate-400">
                    {t.authorRole}
                    {t.dishTag ? ` · ${t.dishTag}` : ''}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LOCATION, HOURS & CONCIERGE CONTACT */}
      <section className="py-16 bg-[#0B0D11]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
                  Visite-nos em Maputo
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
                  Localização &amp; Horário
                </h2>
              </div>

              <div className="space-y-4 text-sm text-slate-300 border-t border-white/10 pt-5">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#F5B82E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">{settings.address}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{settings.addressNote}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#F5B82E] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Horário de Funcionamento</p>
                    <p className="text-xs text-slate-400 mt-0.5">{settings.openingHours}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Atendimento via WhatsApp
                </a>
                <a
                  href={settings.instagramUrl || 'https://www.instagram.com/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 border border-white/15 bg-[#12161F] text-white text-xs font-medium rounded-md hover:border-[#F5B82E] transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#F5B82E]" />
                  {settings.instagramHandle || '@lokeixon_restaurante'}
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LocationMap />
            </div>
          </div>
        </div>
      </section>

      {/* Official Poster Lightbox */}
      {posterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="relative max-w-2xl w-full rounded-xl border border-white/15 bg-[#12161F] p-4">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
              <h3 className="font-display text-xl font-bold uppercase text-[#F5B82E]">
                Menu da Semana – Cartaz Oficial
              </h3>
              <button
                type="button"
                onClick={() => setPosterModalOpen(false)}
                aria-label="Fechar cartaz"
                className="p-1.5 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[78vh] overflow-auto flex justify-center">
              <img
                src={ASSET_MENU_POSTER}
                alt="Cartaz oficial Menu da Semana Lokeixon Restaurante & Bar"
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
