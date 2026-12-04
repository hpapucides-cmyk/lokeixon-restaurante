import React from 'react';
import { ArrowRight, Clock, Flame, MapPin, UtensilsCrossed } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { ASSET_CULINARY_VIDEO, ASSET_MENU_POSTER } from '../data/lokeixonSeed';

export const AboutPage: React.FC = () => {
  const { settings, navigate } = useRestaurant();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Editorial Intro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border-b border-white/10 pb-14">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
            A Nossa História
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white text-balance">
            {settings.name}
          </h1>
          <p className="text-base text-slate-200 leading-relaxed">{settings.description}</p>
          <p className="text-sm text-slate-300 leading-relaxed">
            De segunda a sexta-feira, o nosso Menu da Semana celebra os pratos que conquistaram
            Maputo — desde o Prego no Prato e Vermelhão Grelhado até à emblemática Feijoada à
            Lokeixon e mariscos frescos na brasa — sempre acompanhados por entradas caseiras,
            sobremesas artesanais e serviço de bar atento.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('menu')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
            >
              Ver Menu da Semana
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('reservations')}
              className="px-5 py-3 border border-white/15 bg-[#12161F] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:border-[#F5B82E] transition-colors"
            >
              Reservar Mesa
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="card-3d-tilt overflow-hidden rounded-2xl border border-white/15 bg-[#12161F] shadow-2xl">
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={ASSET_MENU_POSTER}
              className="w-full aspect-[4/3] object-cover"
            >
              <source src={ASSET_CULINARY_VIDEO} type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      {/* Three Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-3">
          <Flame className="w-6 h-6 text-[#F5B82E]" />
          <h2 className="font-display text-2xl font-bold uppercase text-white">Grelha &amp; Sabor</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Peixe fresco, camarão, lulas e bifes grelhados no momento certo, respeitando a textura e
            os temperos tradicionais.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-3">
          <UtensilsCrossed className="w-6 h-6 text-[#F5B82E]" />
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Menu Diário Renovado
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Cada dia da semana traz novas combinações equilibradas entre cozinha tradicional, massas
            cremosas e grelhados leves.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-3">
          <Clock className="w-6 h-6 text-[#F5B82E]" />
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Salão, Bar &amp; Delivery
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Recebemos os nossos clientes na {settings.address} ou entregamos diretamente através da
            nossa linha de encomendas ({settings.phone}).
          </p>
        </div>
      </div>

      {/* Location Highlight */}
      <div className="rounded-2xl bg-[#F5B82E] text-[#0B0D11] p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#DC2626]">
            <MapPin className="w-4 h-4" />
            <span>{settings.city}</span>
          </div>
          <h3 className="font-display text-3xl sm:text-4xl font-bold uppercase text-[#0B0D11]">
            {settings.address} · {settings.addressNote}
          </h3>
          <p className="text-sm font-medium text-[#0B0D11]/80">{settings.openingHours}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('contact')}
          className="px-6 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
        >
          Ver Mapa &amp; Contactos
        </button>
      </div>
    </div>
  );
};
