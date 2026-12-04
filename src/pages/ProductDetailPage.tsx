import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  MessageCircle,
  Minus,
  Plus,
  Video,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { ProductCard } from '../components/ProductCard';
import { ASSET_MENU_POSTER } from '../data/lokeixonSeed';

export const ProductDetailPage: React.FC = () => {
  const { selectedProductId, products, navigate, addToCart, setCartOpen, settings } =
    useRestaurant();

  const product =
    products.find((p) => p.id === selectedProductId) || products[0];

  const [viewMode, setViewMode] = useState<'video' | 'image'>(
    product?.videoUrl ? 'video' : 'image'
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <p className="font-display text-3xl uppercase text-white">Prato não encontrado</p>
        <button
          type="button"
          onClick={() => navigate('menu')}
          className="mt-4 px-5 py-2.5 bg-[#DC2626] text-white text-xs font-bold uppercase tracking-wider rounded-md"
        >
          Voltar ao Cardápio
        </button>
      </div>
    );
  }

  const activeMediaMode: 'video' | 'image' =
    viewMode === 'video' && product.videoUrl
      ? 'video'
      : product.imageUrl
      ? 'image'
      : 'video';

  const unitPrice =
    product.isPromo && product.promoPrice ? product.promoPrice : product.price;
  const whatsappClean = settings.whatsapp.replace(/\D/g, '') || '258862334503';
  const directWhatsApp = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    `Olá ${settings.name}! Gostaria de encomendar ${quantity}x ${product.name} (${
      unitPrice * quantity
    } ${product.currency}).`
  )}`;

  const related = products
    .filter((p) => p.id !== product.id && p.available)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <button
        type="button"
        onClick={() => navigate('menu')}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-[#F5B82E] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar ao Cardápio Digital
      </button>

      {/* Contiguous Purchase & Real Media Presentation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Sticky Real Video / Photography Gallery */}
        <div className="lg:col-span-7 space-y-3 lg:sticky lg:top-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 bg-[#12161F] border border-white/10 p-1 rounded-lg">
              {product.videoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('video');
                    setZoomed(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
                    activeMediaMode === 'video'
                      ? 'bg-[#F5B82E] text-[#0B0D11]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" />
                  Vídeo de Preparação
                </button>
              )}
              {(product.imageUrl || ASSET_MENU_POSTER) && (
                <button
                  type="button"
                  onClick={() => setViewMode('image')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
                    activeMediaMode === 'image'
                      ? 'bg-[#F5B82E] text-[#0B0D11]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Fotografia &amp; Menu
                </button>
              )}
            </div>

            {activeMediaMode === 'image' && (
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#F5B82E]"
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                {zoomed ? 'Reduzir Zoom' : 'Ampliar Imagem'}
              </button>
            )}
          </div>

          {activeMediaMode === 'video' && product.videoUrl ? (
            <div className="card-3d-tilt relative h-[420px] md:h-[490px] overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
              <video
                key={product.videoUrl}
                controls
                autoPlay
                muted
                loop
                playsInline
                poster={product.imageUrl || ASSET_MENU_POSTER}
                className="h-full w-full object-cover"
              >
                <source src={product.videoUrl} type="video/mp4" />
              </video>
            </div>
          ) : (
            <div className="card-3d-tilt relative h-[420px] md:h-[490px] overflow-hidden rounded-2xl border border-white/15 bg-[#12161F] shadow-2xl">
              <img
                src={product.imageUrl || ASSET_MENU_POSTER}
                alt={product.name}
                referrerPolicy="no-referrer"
                onClick={() => setZoomed((z) => !z)}
                className={`h-full w-full object-contain cursor-zoom-in transition-transform duration-500 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
            </div>
          )}
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-5 space-y-6 rounded-2xl border border-white/10 bg-[#12161F] p-6 sm:p-8">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{product.categoryName}</span>
              {product.dayLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.dayLabel}</span>
                </>
              )}
              {product.isSpeciality && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F5B82E] font-semibold">Especialidade do Chef</span>
                </>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white text-balance">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="font-mono text-3xl font-bold text-[#F5B82E] tabular-nums">
                {unitPrice} {product.currency}
              </span>
              {product.isPromo && product.promoPrice && (
                <span className="font-mono text-sm text-slate-500 line-through tabular-nums">
                  {product.price} {product.currency}
                </span>
              )}
              <span className="text-xs text-slate-400">
                {product.available ? 'Disponível hoje' : 'Temporariamente indisponível'}
              </span>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed border-t border-white/10 pt-5">
            {product.description}
          </p>

          {product.ingredients.length > 0 && (
            <div className="space-y-2.5 border-t border-white/10 pt-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                Ingredientes &amp; Acompanhamentos
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-300">
                {product.ingredients.map((ing) => (
                  <li key={ing} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#F5B82E] shrink-0" />
                    <span>{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-4 border-t border-white/10 pt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                Quantidade
              </span>
              <div className="flex items-center border border-white/15 rounded-lg bg-[#0B0D11]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir"
                  className="p-2.5 text-slate-300 hover:text-white"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-mono text-sm tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar"
                  className="p-2.5 text-slate-300 hover:text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!product.available}
              onClick={() => {
                addToCart(product, quantity);
                setCartOpen(true);
              }}
              className="w-full py-3.5 bg-[#DC2626] text-white font-display text-sm font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] disabled:opacity-40 transition-colors"
            >
              Adicionar ao Pedido · {unitPrice * quantity} {product.currency}
            </button>

            <a
              href={directWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 border border-white/15 bg-[#0B0D11] text-white text-sm font-medium rounded-md hover:border-[#F5B82E] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#F5B82E]" />
              Encomendar Diretamente no WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Related Dishes */}
      {related.length > 0 && (
        <section className="border-t border-white/10 pt-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mb-6">
            Outras Sugestões do Menu
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
