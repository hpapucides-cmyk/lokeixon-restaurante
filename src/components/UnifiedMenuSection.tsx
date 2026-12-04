import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Eye, Plus, Search, Video, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { ASSET_MENU_POSTER } from '../data/lokeixonSeed';
import type { MenuProduct } from '../types';

interface UnifiedMenuSectionProps {
  id?: string;
  compactTopPadding?: boolean;
}

export const UnifiedMenuSection: React.FC<UnifiedMenuSectionProps> = ({
  id = 'menu-lokeixon',
  compactTopPadding = false,
}) => {
  const { categories, products, navigate, addToCart, setCartOpen } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [posterModalOpen, setPosterModalOpen] = useState(false);

  // Mouse hover reveal state
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [hoveredDish, setHoveredDish] = useState<MenuProduct | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  const availableProducts = useMemo(
    () => products.filter((p) => p.available),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return availableProducts.filter((p) => {
      if (selectedCategory !== 'all' && p.categoryId !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [availableProducts, selectedCategory, searchQuery]);

  const handleBoardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = boardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    setCursorPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <section
      id={id}
      className={`${
        compactTopPadding ? 'py-12' : 'py-16'
      } border-b border-white/10 bg-[#0B0D11]`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Compact Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F5B82E]">
              Um Único Menu · Escolha Livremente
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
              Cardápio Lokeixon
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Procurar prato ou ingrediente..."
                className="w-full rounded-md border border-white/15 bg-[#12161F] pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#F5B82E] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setPosterModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 border border-white/15 bg-[#12161F] text-xs font-semibold uppercase tracking-wider text-white rounded-md hover:border-[#F5B82E] transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-4 h-4 text-[#F5B82E]" />
              Cartaz Oficial
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider rounded-md border transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                : 'border-white/10 bg-[#12161F] text-slate-300 hover:text-white hover:border-white/25'
            }`}
          >
            Todos ({availableProducts.length})
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'border-[#DC2626] bg-[#DC2626] text-white'
                  : 'border-white/10 bg-[#12161F] text-slate-300 hover:text-white hover:border-white/25'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Compact 5-Star Two-Column Menu Sheet with Mouse Spotlight & Hover Reveal */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#12161F] p-10 text-center space-y-3">
            <p className="font-display text-2xl font-bold uppercase text-white">
              Nenhum prato encontrado
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
            >
              Mostrar Todo o Cardápio
            </button>
          </div>
        ) : (
          <div
            ref={boardRef}
            onMouseMove={handleBoardMouseMove}
            onMouseLeave={() => setHoveredDish(null)}
            className="hover-reveal-surface rounded-2xl border border-white/10 bg-[#12161F] p-4 sm:p-6 overflow-hidden"
          >
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-1">
              {filteredProducts.map((product) => {
                const displayPrice =
                  product.isPromo && product.promoPrice ? product.promoPrice : product.price;
                return (
                  <div
                    key={product.id}
                    onMouseEnter={() => setHoveredDish(product)}
                    onMouseLeave={() =>
                      setHoveredDish((curr) => (curr?.id === product.id ? null : curr))
                    }
                    className="group menu-row-reveal flex items-center justify-between gap-4 border-b border-white/10 px-2.5 py-3.5 rounded-lg hover:border-[#F5B82E]/40"
                  >
                    {/* Left: Thumbnail + Name & Hover Reveal Subtitle */}
                    <button
                      type="button"
                      onClick={() => navigate('product', product.id)}
                      className="relative z-10 flex items-center gap-3.5 min-w-0 flex-1 text-left focus:outline-none"
                    >
                      <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-white/10 shrink-0 group-hover:border-[#F5B82E] group-hover:scale-105 transition-all duration-300">
                        <img
                          src={product.imageUrl || ASSET_MENU_POSTER}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span className="font-semibold text-[#F5B82E] uppercase tracking-wider">
                            {product.categoryName}
                          </span>
                          {product.isSpeciality && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Chef</span>
                            </>
                          )}
                          {product.videoUrl && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-slate-300">
                                <Video className="w-3 h-3 text-[#F5B82E]" />
                                Vídeo
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white group-hover:text-[#F5B82E] transition-colors truncate">
                            {product.name}
                          </h3>
                          <ArrowUpRight className="w-4 h-4 text-[#F5B82E] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 shrink-0" />
                        </div>

                        {/* Smooth Hover Reveal: transitions from description to highlighted ingredients & CTA cue */}
                        <div className="relative h-4 overflow-hidden mt-0.5">
                          <p className="text-xs text-slate-400 truncate transition-all duration-300 group-hover:-translate-y-4 group-hover:opacity-0">
                            {product.description}
                          </p>
                          <p className="text-xs font-medium text-[#F5B82E] truncate absolute inset-x-0 top-0 translate-y-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            {product.ingredients.slice(0, 4).join(' · ')}
                          </p>
                        </div>
                      </div>
                    </button>

                    {/* Right: Price + Compact Order Button */}
                    <div className="relative z-10 flex items-center gap-3 shrink-0">
                      <div className="text-right font-mono tabular-nums transition-transform duration-300 group-hover:-translate-x-0.5">
                        <span className="block text-base sm:text-lg font-bold text-[#F5B82E]">
                          {displayPrice} {product.currency}
                        </span>
                        {product.isPromo && product.promoPrice && (
                          <span className="block text-[11px] text-slate-500 line-through">
                            {product.price} {product.currency}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product, 1);
                          setCartOpen(true);
                        }}
                        aria-label={`Pedir ${product.name}`}
                        className="inline-flex items-center gap-1 px-3 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded hover:bg-[#B91C1C] group-hover:shadow-lg group-hover:shadow-[#DC2626]/30 transition-all duration-200 whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Pedir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Floating Cursor Reveal Preview Card on Desktop when hovering a dish */}
      {hoveredDish && (
        <div
          aria-hidden="true"
          style={{
            left: `${Math.min(cursorPos.x + 22, typeof window !== 'undefined' ? window.innerWidth - 290 : cursorPos.x + 22)}px`,
            top: `${Math.max(80, Math.min(cursorPos.y - 110, typeof window !== 'undefined' ? window.innerHeight - 280 : cursorPos.y))}px`,
          }}
          className="hidden lg:block fixed z-50 w-64 pointer-events-none rounded-xl overflow-hidden border border-[#F5B82E]/50 bg-[#0B0D11]/95 shadow-2xl backdrop-blur-md transition-opacity duration-150"
        >
          <div className="relative aspect-[16/10] bg-black">
            {hoveredDish.videoUrl ? (
              <video
                key={hoveredDish.id}
                autoPlay
                muted
                loop
                playsInline
                poster={hoveredDish.imageUrl || ASSET_MENU_POSTER}
                className="h-full w-full object-cover"
              >
                <source src={hoveredDish.videoUrl} type="video/mp4" />
              </video>
            ) : (
              <img
                src={hoveredDish.imageUrl || ASSET_MENU_POSTER}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11] via-transparent to-transparent" />
            <span className="absolute bottom-2 left-3 font-mono text-xs font-bold text-[#F5B82E] tabular-nums">
              {hoveredDish.isPromo && hoveredDish.promoPrice
                ? hoveredDish.promoPrice
                : hoveredDish.price}{' '}
              {hoveredDish.currency}
            </span>
          </div>
          <div className="p-3 space-y-1">
            <p className="font-display text-base font-bold uppercase text-white leading-tight">
              {hoveredDish.name}
            </p>
            <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
              {hoveredDish.description}
            </p>
          </div>
        </div>
      )}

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
    </section>
  );
};
