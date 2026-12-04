import React from 'react';
import { Instagram, Lock, MapPin, Phone } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export const Footer: React.FC = () => {
  const { settings, navigate, isAdmin } = useRestaurant();
  const whatsappClean = settings.whatsapp.replace(/\D/g, '') || '258862334503';

  return (
    <footer className="border-t border-white/10 bg-[#07090C] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-bold uppercase tracking-wide text-[#F5B82E]">
              {settings.name}
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">{settings.tagline}</p>
            <div className="pt-2">
              <a
                href={settings.instagramUrl || 'https://www.instagram.com/'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5B82E] hover:text-white transition-colors"
              >
                <Instagram className="w-4 h-4" />
                {settings.instagramHandle || '@lokeixon_restaurante'}
              </a>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Explorar
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('menu')} className="hover:text-[#F5B82E] transition-colors">
                  Cardápio Único
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('gallery')} className="hover:text-[#F5B82E] transition-colors">
                  Galeria &amp; Vídeos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('about')} className="hover:text-[#F5B82E] transition-colors">
                  Sobre o Lokeixon
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('reservations')} className="hover:text-[#F5B82E] transition-colors">
                  Reservar Mesa
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Localização &amp; Horário
            </p>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F5B82E] shrink-0 mt-0.5" />
                <span>
                  {settings.address}
                  {settings.addressNote ? `, ${settings.addressNote}` : ''}
                  {settings.city ? ` · ${settings.city}` : ''}
                </span>
              </p>
              <p className="text-xs leading-relaxed text-slate-400">{settings.openingHours}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-4">
              Encomendas &amp; Delivery
            </p>
            <div className="space-y-3 text-sm">
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white hover:text-[#F5B82E] font-mono tabular-nums transition-colors"
              >
                <Phone className="w-4 h-4 text-[#DC2626]" />
                {settings.phone}
              </a>
              <div>
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  className="text-xs text-slate-300 hover:text-white underline underline-offset-4 transition-colors"
                >
                  Enviar Mensagem / Eventos
                </button>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate(isAdmin ? 'admin' : 'admin-login')}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#F5B82E] transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {isAdmin ? 'Painel de Gestão' : 'Acesso Administrativo'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.name}. Todos os direitos reservados.</p>
          <p>{settings.address} · {settings.city}</p>
        </div>
      </div>
    </footer>
  );
};
