import React from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { ProductCard } from '../components/ProductCard';

export const SpecialitiesPage: React.FC = () => {
  const { products } = useRestaurant();

  const sections = [
    {
      kicker: 'Assinatura da Cozinha',
      title: 'Especialidades do Chef',
      items: products.filter((p) => p.isSpeciality),
    },
    {
      kicker: 'Os Favoritos dos Clientes',
      title: 'Pratos Mais Populares',
      items: products.filter((p) => p.isPopular),
    },
    {
      kicker: 'Destaques da Semana',
      title: 'Promoções & Sugestões Especiais',
      items: products.filter((p) => p.isPromo),
    },
    {
      kicker: 'Recém-Chegados & Selecionados',
      title: 'Novidades & Recomendados',
      items: products.filter((p) => p.isNew || p.isRecommended),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
          Curadoria Lokeixon
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white mt-1">
          Especialidades do Restaurante
        </h1>
        <p className="mt-2 text-sm text-slate-300 max-w-2xl">
          Dos grelhados no carvão às receitas tradicionais da casa, descubra os pratos que definem
          a identidade gastronómica do Lokeixon Restaurante &amp; Bar.
        </p>
      </div>

      {sections.map(
        (sec) =>
          sec.items.length > 0 && (
            <section key={sec.title} className="space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5B82E]">
                  {sec.kicker}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-white mt-1">
                  {sec.title}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sec.items.map((product) => (
                  <ProductCard key={`${sec.title}-${product.id}`} product={product} />
                ))}
              </div>
            </section>
          )
      )}
    </div>
  );
};
