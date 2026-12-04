import React, { useMemo, useState } from 'react';
import { Play, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import type { MediaCategory, MediaItem } from '../types';

const CATEGORY_LABELS: Record<'all' | MediaCategory, string> = {
  all: 'Todos',
  atmosphere: 'Ambiente',
  preparation: 'Preparação',
  chef: 'Chef & Brasa',
  dishes: 'Pratos',
  events: 'Eventos',
};

export const GalleryPage: React.FC = () => {
  const { media } = useRestaurant();
  const [filter, setFilter] = useState<'all' | MediaCategory>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'video' | 'image'>('all');
  const [activeMedia, setActiveMedia] = useState<MediaItem | null>(null);

  const filtered = useMemo(() => {
    return media.filter((m) => {
      if (filter !== 'all' && m.category !== filter) return false;
      if (typeFilter !== 'all' && m.type !== typeFilter) return false;
      return true;
    });
  }, [media, filter, typeFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
          Experiência Audiovisual
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
          Galeria &amp; Vídeos do Lokeixon
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Acompanhe o fogo da grelha, o empratamento dos nossos pratos e o serviço de bar que tornam
          cada visita memorável.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(CATEGORY_LABELS) as ('all' | MediaCategory)[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider rounded-md border transition-colors whitespace-nowrap ${
                filter === key
                  ? 'border-[#DC2626] bg-[#DC2626] text-white'
                  : 'border-white/10 bg-[#12161F] text-slate-300 hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-[#12161F] border border-white/10 p-1 rounded-lg self-start">
          {(
            [
              ['all', 'Tudo'],
              ['video', 'Vídeos'],
              ['image', 'Fotografias'],
            ] as ['all' | 'video' | 'image', string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTypeFilter(key)}
              className={`px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
                typeFilter === key
                  ? 'bg-[#F5B82E] text-[#0B0D11]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#12161F] p-12 text-center">
          <p className="font-display text-2xl font-bold uppercase text-white">
            Sem conteúdos nesta categoria
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setTypeFilter('all');
            }}
            className="mt-4 px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
          >
            Mostrar Toda a Galeria
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
              }}
              className="group hover-reveal-surface card-3d-tilt overflow-hidden rounded-xl border border-white/10 bg-[#12161F] hover:border-[#F5B82E]/50 flex flex-col"
            >
              <button
                type="button"
                onClick={() => setActiveMedia(item)}
                className="relative aspect-video w-full overflow-hidden bg-black text-left"
              >
                {item.type === 'video' ? (
                  <>
                    <video
                      muted
                      playsInline
                      preload="metadata"
                      poster={item.thumbnailUrl}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    >
                      <source src={item.url} type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/15 transition-colors">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </>
                ) : (
                  <img
                    src={item.url}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5B82E]">
                    Clique para abrir em ecrã completo
                  </span>
                </div>
              </button>

              <div className="relative z-10 p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#F5B82E]">
                    {CATEGORY_LABELS[item.category]} · {item.type === 'video' ? 'Vídeo' : 'Fotografia'}
                  </p>
                  <h3 className="font-display text-2xl font-bold uppercase text-white group-hover:text-[#F5B82E] transition-colors mt-1">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">{item.caption}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Video / Image Player Modal */}
      {activeMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="relative max-w-4xl w-full rounded-xl border border-white/15 bg-[#12161F] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <p className="text-xs text-[#F5B82E] font-semibold">
                  {CATEGORY_LABELS[activeMedia.category]}
                </p>
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  {activeMedia.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMedia(null)}
                aria-label="Fechar reprodutor"
                className="p-2 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[75vh]">
              {activeMedia.type === 'video' ? (
                <video controls autoPlay playsInline className="max-h-[72vh] w-full">
                  <source src={activeMedia.url} type="video/mp4" />
                </video>
              ) : (
                <img
                  src={activeMedia.url}
                  alt={activeMedia.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto object-contain"
                />
              )}
            </div>
            {activeMedia.caption && (
              <p className="px-5 py-3 text-sm text-slate-300 border-t border-white/10">
                {activeMedia.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
