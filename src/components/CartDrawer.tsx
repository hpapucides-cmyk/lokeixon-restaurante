import React, { useState } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    buildWhatsAppOrderUrl,
    navigate,
  } = useRestaurant();

  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

  if (!cartOpen) return null;

  const whatsappUrl = buildWhatsAppOrderUrl(customerName, deliveryAddress, notes);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75">
      <div className="relative flex h-full w-full max-w-md flex-col bg-[#12161F] border-l border-white/10 text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F5B82E]" />
            <h2 className="font-display text-2xl font-bold uppercase">O Seu Pedido</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Fechar carrinho"
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-display text-2xl font-bold uppercase text-white">Pedido Vazio</p>
              <p className="text-sm text-slate-300">
                Explore o Menu da Semana e adicione os seus pratos favoritos para encomenda ou
                take-away.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('menu');
                }}
                className="px-5 py-2.5 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
              >
                Explorar Cardápio
              </button>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-white/10">
                {cart.map(({ product, quantity }) => {
                  const unitPrice =
                    product.isPromo && product.promoPrice ? product.promoPrice : product.price;
                  return (
                    <li key={product.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[#F5B82E] font-medium">{product.categoryName}</p>
                        <h3 className="text-sm font-semibold text-white truncate">{product.name}</h3>
                        <p className="font-mono text-xs text-slate-300 tabular-nums mt-0.5">
                          {unitPrice} {product.currency} × {quantity} = {unitPrice * quantity}{' '}
                          {product.currency}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center border border-white/15 rounded-lg bg-[#0B0D11]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label="Diminuir quantidade"
                            className="p-1.5 text-slate-300 hover:text-white"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 font-mono text-xs tabular-nums">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            aria-label="Aumentar quantidade"
                            className="p-1.5 text-slate-300 hover:text-white"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remover ${product.name}`}
                          className="p-1.5 text-slate-400 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Customer Delivery / Order Details */}
              <div className="space-y-3 pt-4 border-t border-white/10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F5B82E]">
                  Dados para Encomenda
                </p>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="O seu nome"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F5B82E] focus:outline-none"
                />
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Endereço de entrega ou 'Levantar no Restaurante'"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F5B82E] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Notas da cozinha (ponto da carne, sem cebola, etc.)"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#F5B82E] focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-white/10 bg-[#0B0D11] px-6 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Total Estimado</span>
              <span className="font-mono text-xl font-bold text-[#F5B82E] tabular-nums">
                {cartTotal} MT
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearCart}
                className="px-4 py-3 text-xs font-medium text-slate-300 border border-white/15 rounded-md hover:text-white hover:border-white/30 transition-colors"
              >
                Limpar
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar no WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
