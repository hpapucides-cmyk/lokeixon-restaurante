import React, { useRef, useState } from 'react';
import { ArrowUpRight, Image as ImageIcon, Play, Plus, Utensils } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import type { MenuProduct } from '../types';

export const ProductCard: React.FC<{ product: MenuProduct }> = ({ product }) => {
  const { navigate, addToCart, setCartOpen } = useRestaurant();
  const [imgError, setImgError] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);

  const displayPrice =
    product.isPromo && product.promoPrice ? product.promoPrice : product.price;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="group hover-reveal-surface card-3d-tilt flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#12161F] hover:border-[#F5B82E]/50"
    >
      {/* Visual 4:3 Stage with Real Food Photography & Hover Reveal Overlay */}
      <button
        type="button"
        onClick={() => navigate('product', product.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0D11] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B82E]"
      >
        {product.imageUrl && !imgError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#191F2B] to-[#0B0D11] p-6 text-center">
            <Utensils className="w-8 h-8 text-[#F5B82E] mb-2" />
            <span className="font-display text-lg uppercase text-white">{product.name}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D11]/95 via-[#0B0D11]/35 to-transparent transition-opacity duration-300" />

        {/* Reveal ingredients & quick preview prompt on hover */}
        <div className="absolute inset-x-3.5 bottom-10 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none">
          <p className="text-[11px] font-medium text-[#F5B82E] truncate">
            {product.ingredients.slice(0, 4).join(' · ')}
          </p>
        </div>

        {/* Unboxed subtle bottom metadata indicator */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs text-slate-200">
          <span className="inline-flex items-center gap-1.5 font-medium group-hover:text-[#F5B82E] transition-colors">
            <ImageIcon className="w-3.5 h-3.5 text-[#F5B82E]" />
            Explorar Prato
          </span>
          {product.videoUrl && (
            <span className="inline-flex items-center gap-1 font-semibold text-[#F5B82E]">
              <Play className="w-3 h-3 fill-current" />
              Vídeo
            </span>
          )}
        </div>
      </button>

      {/* Content */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <span>{product.categoryName}</span>
            {product.isSpeciality && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#F5B82E] font-medium">Especialidade</span>
              </>
            )}
            {product.isPromo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#DC2626] font-semibold">
                  {product.promoLabel || 'Promoção'}
                </span>
              </>
            )}
            {!product.available && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-red-400">Indisponível</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('product', product.id)}
            className="mt-1.5 text-left block w-full group/title"
          >
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white group-hover/title:text-[#F5B82E] transition-colors leading-snug">
              {product.name}
            </h3>
          </button>

          <p className="mt-2 text-sm text-slate-300 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div className="font-mono tabular-nums">
            <span className="text-lg font-bold text-[#F5B82E]">
              {displayPrice} {product.currency}
            </span>
            {product.isPromo && product.promoPrice && (
              <span className="ml-2 text-xs text-slate-500 line-through">
                {product.price} {product.currency}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('product', product.id)}
              aria-label={`Ver detalhes de ${product.name}`}
              className="p-2 rounded-md border border-white/10 text-slate-300 hover:text-white hover:border-[#F5B82E] transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!product.available}
              onClick={() => {
                addToCart(product, 1);
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider hover:bg-[#B91C1C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Pedir
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
