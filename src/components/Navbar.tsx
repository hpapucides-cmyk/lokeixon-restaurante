import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import type { PageRoute } from '../types';

export const Navbar: React.FC = () => {
  const { route, navigate, cartCount, setCartOpen, settings, isAdmin } = useRestaurant();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; to: PageRoute }[] = [
    { label: 'Início', to: 'home' },
    { label: 'Cardápio', to: 'menu' },
    { label: 'Galeria', to: 'gallery' },
    { label: 'Sobre', to: 'about' },
    { label: 'Contacto', to: 'contact' },
  ];

  const handleNav = (to: PageRoute) => {
    navigate(to);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0D11]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-2xl font-bold uppercase tracking-wider text-[#F5B82E] hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          Lokeixon
        </button>

        {/* Zone 2: 5 concise single-line nav links with one unified Cardápio */}
        <nav
          aria-label="Navegação Principal"
          className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.14em]"
        >
          {navItems.map((item) => {
            const active =
              route === item.to ||
              ((route === 'product' || route === 'specialities') && item.to === 'menu');
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNav(item.to)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#F5B82E]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#F5B82E]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Cart icon + 1 Primary Crimson Action CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Abrir carrinho (${cartCount} itens)`}
            className="relative inline-flex items-center justify-center p-2 text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-white/5"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="ml-1 font-mono text-xs font-semibold text-[#F5B82E] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('reservations')}
            className="hidden sm:inline-flex px-4 py-2 text-xs font-bold uppercase tracking-wider bg-[#DC2626] text-white rounded-md hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
          >
            Reservar Mesa
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex items-center justify-center p-2 text-white rounded-lg hover:bg-white/5"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0B0D11] px-4 py-4 space-y-1">
          {[
            { label: 'Início', to: 'home' as PageRoute },
            { label: 'Cardápio Único', to: 'menu' as PageRoute },
            { label: 'Galeria & Vídeos', to: 'gallery' as PageRoute },
            { label: 'Sobre Nós', to: 'about' as PageRoute },
            { label: 'Reservas', to: 'reservations' as PageRoute },
            { label: 'Contacto', to: 'contact' as PageRoute },
            {
              label: isAdmin ? 'Painel Admin' : 'Área Admin',
              to: (isAdmin ? 'admin' : 'admin-login') as PageRoute,
            },
          ].map((item) => (
            <button
              key={item.to}
              type="button"
              onClick={() => handleNav(item.to)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold uppercase tracking-wider transition-colors ${
                route === item.to
                  ? 'bg-[#141821] text-[#F5B82E]'
                  : 'text-slate-300 hover:text-white hover:bg-[#141821]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-white/10 text-xs text-slate-400 px-3">
            {settings.phone} · {settings.address}
          </div>
        </div>
      )}
    </header>
  );
};
