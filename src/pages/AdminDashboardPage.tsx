import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Database,
  FolderKanban,
  Image as ImageIcon,
  LogOut,
  Mail,
  Plus,
  Save,
  Settings,
  Shield,
  Trash2,
  Upload,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { ASSET_BAR_VIDEO, ASSET_CULINARY_VIDEO, ASSET_MENU_POSTER } from '../data/lokeixonSeed';
import type {
  MediaCategory,
  MediaItem,
  MenuCategory,
  MenuProduct,
  RestaurantSettings,
} from '../types';

type AdminTab = 'products' | 'categories' | 'media' | 'settings' | 'reservations' | 'inbox' | 'team';

async function compressImageFileToDataUrl(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas indisponível'));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/webp', 0.8);
        if (dataUrl.length > 620000) {
          resolve(canvas.toDataURL('image/jpeg', 0.65));
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => reject(new Error('Imagem inválida'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Falha ao ler ficheiro'));
    reader.readAsDataURL(file);
  });
}

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    adminRole,
    logout,
    navigate,
    isUsingSeedFallback,
    seedInitialDatabase,
    settings,
    updateSettings,
    categories,
    saveCategory,
    deleteCategory,
    products,
    saveProduct,
    deleteProduct,
    media,
    saveMediaItem,
    deleteMediaItem,
    reservations,
    updateReservationStatus,
    deleteReservation,
    contactMessages,
    updateContactStatus,
    deleteContactMessage,
    testimonials,
    saveTestimonial,
    deleteTestimonial,
    admins,
    addAdminUser,
    removeAdminUser,
  } = useRestaurant();

  const [tab, setTab] = useState<AdminTab>('products');
  const [statusBanner, setStatusBanner] = useState('');
  const [busy, setBusy] = useState(false);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<RestaurantSettings>(settings);
  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  // Product editor state
  const [editingProd, setEditingProd] = useState<Partial<MenuProduct> | null>(null);
  const [ingredientsInput, setIngredientsInput] = useState('');

  // Category editor state
  const [editingCat, setEditingCat] = useState<Partial<MenuCategory> | null>(null);

  // Media editor state
  const [editingMedia, setEditingMedia] = useState<Partial<MediaItem> | null>(null);

  // Team & Testimonials state
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newTestimonialName, setNewTestimonialName] = useState('');
  const [newTestimonialRole, setNewTestimonialRole] = useState('');
  const [newTestimonialQuote, setNewTestimonialQuote] = useState('');
  const [newTestimonialDish, setNewTestimonialDish] = useState('');

  useEffect(() => {
    if (authReady && !isAdmin) {
      navigate('admin-login');
    }
  }, [authReady, isAdmin, navigate]);

  if (!authReady || !isAdmin) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-slate-300">
        A verificar credenciais de administrador…
      </div>
    );
  }

  const notify = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(''), 5000);
  };

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedInitialDatabase();
      notify('Menu oficial do Lokeixon guardado no Firestore com sucesso.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao inicializar base de dados.');
    } finally {
      setBusy(false);
    }
  };

  const openProductEditor = (prod?: MenuProduct) => {
    if (prod) {
      setEditingProd({ ...prod });
      setIngredientsInput((prod.ingredients || []).join(', '));
    } else {
      setEditingProd({
        name: '',
        categoryId: categories[0]?.id || 'cat-entradas',
        categoryName: categories[0]?.name || 'Entradas',
        description: '',
        price: 380,
        currency: 'MT',
        imageUrl: ASSET_MENU_POSTER,
        videoUrl: ASSET_CULINARY_VIDEO,
        modelType: 'steak_plate',
        isSpeciality: false,
        isPopular: false,
        isNew: false,
        isRecommended: false,
        isPromo: false,
        promoLabel: '',
        available: true,
        sortOrder: products.length + 1,
      });
      setIngredientsInput('');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd || !editingProd.name || !editingProd.categoryId) return;
    setBusy(true);
    try {
      await saveProduct({
        ...editingProd,
        name: editingProd.name,
        categoryId: editingProd.categoryId,
        price: Number(editingProd.price) || 160,
        ingredients: ingredientsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditingProd(null);
      notify('Prato guardado e publicado no website.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao guardar prato.');
    } finally {
      setBusy(false);
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProd) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setEditingProd({ ...editingProd, imageUrl: dataUrl });
      notify('Imagem otimizada e anexada ao prato.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao processar imagem.');
    }
  };

  const handleMediaImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingMedia) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setEditingMedia({ ...editingMedia, type: 'image', url: dataUrl });
      notify('Fotografia otimizada e pronta para publicar na galeria.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao processar imagem.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Admin Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
            Painel Administrativo · {adminRole === 'owner' ? 'Proprietário' : 'Gestor'}
          </p>
          <h1 className="font-display text-4xl font-bold uppercase text-white">
            Gestão do Lokeixon
          </h1>
          <p className="text-xs text-slate-400 mt-1">Sessão: {user?.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isUsingSeedFallback && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C] transition-colors"
            >
              <Database className="w-4 h-4" />
              Guardar Menu Oficial no Firestore
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="px-4 py-2.5 border border-white/15 bg-[#12161F] text-xs font-medium text-slate-200 hover:text-white rounded-md"
          >
            Ver Site Público
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/15 bg-[#12161F] text-xs font-medium text-slate-200 hover:text-red-300 rounded-md"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </div>

      {statusBanner && (
        <div className="rounded-lg border border-[#F5B82E]/50 bg-[#F5B82E]/15 px-4 py-3 text-xs text-white">
          {statusBanner}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
        {(
          [
            ['products', 'Produtos & Preços', Utensils],
            ['categories', 'Categorias', FolderKanban],
            ['media', 'Galeria & Vídeos', ImageIcon],
            ['reservations', `Reservas (${reservations.length})`, Calendar],
            ['inbox', `Mensagens (${contactMessages.length})`, Mail],
            ['settings', 'Restaurante & Banners', Settings],
            ['team', 'Testemunhos & Equipa', Shield],
          ] as [AdminTab, string, React.ComponentType<{ className?: string }>][]
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-2 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === key
                ? 'bg-[#F5B82E] text-[#0B0D11]'
                : 'bg-[#12161F] text-slate-300 border border-white/10 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Pratos do Menu ({products.length})
            </h2>
            <button
              type="button"
              onClick={() => openProductEditor()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C]"
            >
              <Plus className="w-4 h-4" />
              Novo Prato
            </button>
          </div>

          {editingProd && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-xl border border-[#F5B82E]/40 bg-[#12161F] p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-display text-2xl font-bold uppercase text-white">
                  {editingProd.id ? `Editar: ${editingProd.name}` : 'Adicionar Novo Prato'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProd(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nome do Prato *</label>
                  <input
                    type="text"
                    required
                    value={editingProd.name || ''}
                    onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">Categoria *</label>
                  <select
                    value={editingProd.categoryId || ''}
                    onChange={(e) => {
                      const cat = categories.find((c) => c.id === e.target.value);
                      setEditingProd({
                        ...editingProd,
                        categoryId: e.target.value,
                        categoryName: cat?.name || '',
                        dayLabel: cat?.dayLabel || cat?.name || '',
                      });
                    }}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Preço (MT) *</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={editingProd.price ?? 380}
                      onChange={(e) =>
                        setEditingProd({ ...editingProd, price: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm font-mono tabular-nums text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Ordem</label>
                    <input
                      type="number"
                      value={editingProd.sortOrder ?? 1}
                      onChange={(e) =>
                        setEditingProd({ ...editingProd, sortOrder: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm font-mono tabular-nums text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Descrição</label>
                <textarea
                  rows={2}
                  value={editingProd.description || ''}
                  onChange={(e) => setEditingProd({ ...editingProd, description: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Ingredientes (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={ingredientsInput}
                  onChange={(e) => setIngredientsInput(e.target.value)}
                  placeholder="Ex: Bife, Ovo, Arroz, Batata Frita, Salada"
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Imagem do Prato (URL ou Upload Local)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingProd.imageUrl || ''}
                      onChange={(e) => setEditingProd({ ...editingProd, imageUrl: e.target.value })}
                      className="flex-1 rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0B0D11] border border-white/15 rounded-lg text-xs cursor-pointer hover:border-[#F5B82E]">
                      <Upload className="w-3.5 h-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProductImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Vídeo Demonstração (URL MP4)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingProd.videoUrl || ''}
                      onChange={(e) => setEditingProd({ ...editingProd, videoUrl: e.target.value })}
                      className="flex-1 rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProd({ ...editingProd, videoUrl: ASSET_CULINARY_VIDEO })
                      }
                      className="px-2.5 py-2 border border-white/15 rounded-lg text-[11px] text-slate-300 hover:text-white"
                    >
                      Vídeo Brasa
                    </button>
                  </div>
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-200">
                {[
                  ['available', 'Disponível no Menu'],
                  ['isSpeciality', 'Especialidade do Chef'],
                  ['isPopular', 'Mais Popular'],
                  ['isNew', 'Novidade'],
                  ['isRecommended', 'Recomendado'],
                  ['isPromo', 'Em Promoção'],
                ].map(([field, label]) => (
                  <label key={field} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editingProd[field as keyof MenuProduct])}
                      onChange={(e) =>
                        setEditingProd({ ...editingProd, [field]: e.target.checked })
                      }
                      className="accent-[#F5B82E]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              {editingProd.isPromo && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Etiqueta de Promoção</label>
                    <input
                      type="text"
                      value={editingProd.promoLabel || ''}
                      onChange={(e) =>
                        setEditingProd({ ...editingProd, promoLabel: e.target.value })
                      }
                      placeholder="Ex: Seleção do Chef"
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      Preço Promocional (MT)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={editingProd.promoPrice || ''}
                      onChange={(e) =>
                        setEditingProd({
                          ...editingProd,
                          promoPrice: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm font-mono tabular-nums text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C]"
                >
                  <Save className="w-4 h-4" />
                  Guardar Prato
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#12161F]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Prato</th>
                  <th className="px-4 py-3">Categoria</th>
                  <th className="px-4 py-3">Preço</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white">{prod.name}</p>
                      <p className="text-xs text-slate-400">
                        {[
                          prod.isSpeciality && 'Especialidade',
                          prod.isPopular && 'Popular',
                          prod.isPromo && 'Promoção',
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Menu Regular'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-300">{prod.categoryName}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#F5B82E]">
                      {prod.price} {prod.currency}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          void saveProduct({ ...prod, available: !prod.available })
                        }
                        className={`text-xs font-medium px-2.5 py-1 rounded-md border ${
                          prod.available
                            ? 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300'
                            : 'border-red-800/60 bg-red-950/30 text-red-300'
                        }`}
                      >
                        {prod.available ? 'Ativo' : 'Desativado'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openProductEditor(prod)}
                        className="text-xs text-[#F5B82E] hover:underline"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteProduct(prod.id)}
                        aria-label={`Eliminar ${prod.name}`}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES */}
      {tab === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Categorias do Menu
            </h2>
            <button
              type="button"
              onClick={() =>
                setEditingCat({
                  name: '',
                  dayLabel: '',
                  description: '',
                  sortOrder: categories.length + 1,
                  active: true,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
            >
              <Plus className="w-4 h-4" />
              Nova Categoria
            </button>
          </div>

          {editingCat && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editingCat.name) return;
                await saveCategory({ ...editingCat, name: editingCat.name });
                setEditingCat(null);
                notify('Categoria guardada.');
              }}
              className="rounded-xl border border-[#F5B82E]/40 bg-[#12161F] p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nome *</label>
                  <input
                    type="text"
                    required
                    value={editingCat.name || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Dia / Subtítulo</label>
                  <input
                    type="text"
                    value={editingCat.dayLabel || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, dayLabel: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Ordem</label>
                  <input
                    type="number"
                    value={editingCat.sortOrder ?? 1}
                    onChange={(e) =>
                      setEditingCat({ ...editingCat, sortOrder: Number(e.target.value) })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={editingCat.active !== false}
                    onChange={(e) => setEditingCat({ ...editingCat, active: e.target.checked })}
                    className="accent-[#F5B82E]"
                  />
                  Categoria Ativa
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingCat(null)}
                    className="px-4 py-2 text-xs text-slate-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
                  >
                    Guardar Categoria
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-white/10 bg-[#12161F] p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#F5B82E]">Ordem #{c.sortOrder}</p>
                  <h3 className="font-display text-xl font-bold uppercase text-white">{c.name}</h3>
                  <p className="text-xs text-slate-400">{c.description || c.dayLabel}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setEditingCat(c)}
                    className="text-[#F5B82E] hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteCategory(c.id)}
                    className="text-red-400 hover:text-red-300"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MEDIA GALLERY */}
      {tab === 'media' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Biblioteca de Imagens &amp; Vídeos
            </h2>
            <button
              type="button"
              onClick={() =>
                setEditingMedia({
                  title: '',
                  caption: '',
                  type: 'video',
                  category: 'dishes',
                  url: ASSET_BAR_VIDEO,
                  featured: true,
                  sortOrder: media.length + 1,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
            >
              <Plus className="w-4 h-4" />
              Adicionar Média
            </button>
          </div>

          {editingMedia && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editingMedia.title || !editingMedia.url) return;
                await saveMediaItem({
                  ...editingMedia,
                  title: editingMedia.title,
                  type: editingMedia.type || 'image',
                  category: (editingMedia.category || 'dishes') as MediaCategory,
                  url: editingMedia.url,
                });
                setEditingMedia(null);
                notify('Conteúdo multimédia guardado.');
              }}
              className="rounded-xl border border-[#F5B82E]/40 bg-[#12161F] p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Título *</label>
                  <input
                    type="text"
                    required
                    value={editingMedia.title || ''}
                    onChange={(e) => setEditingMedia({ ...editingMedia, title: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Tipo</label>
                  <select
                    value={editingMedia.type || 'image'}
                    onChange={(e) =>
                      setEditingMedia({
                        ...editingMedia,
                        type: e.target.value as 'image' | 'video',
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                  >
                    <option value="image">Fotografia</option>
                    <option value="video">Vídeo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Secção</label>
                  <select
                    value={editingMedia.category || 'dishes'}
                    onChange={(e) =>
                      setEditingMedia({
                        ...editingMedia,
                        category: e.target.value as MediaCategory,
                      })
                    }
                    className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                  >
                    <option value="atmosphere">Ambiente</option>
                    <option value="preparation">Preparação</option>
                    <option value="chef">Chef &amp; Brasa</option>
                    <option value="dishes">Pratos</option>
                    <option value="events">Eventos</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  URL ou Upload de Ficheiro *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editingMedia.url || ''}
                    onChange={(e) => setEditingMedia({ ...editingMedia, url: e.target.value })}
                    className="flex-1 rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0B0D11] border border-white/15 rounded-lg text-xs cursor-pointer hover:border-[#F5B82E]">
                    <Upload className="w-3.5 h-3.5" />
                    Upload Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMediaImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">Legenda</label>
                <input
                  type="text"
                  value={editingMedia.caption || ''}
                  onChange={(e) => setEditingMedia({ ...editingMedia, caption: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingMedia(null)}
                  className="px-4 py-2 text-xs text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
                >
                  Publicar na Galeria
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {media.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-white/10 bg-[#12161F] overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-video bg-black">
                  {m.type === 'video' ? (
                    <video muted playsInline preload="metadata" className="h-full w-full object-cover">
                      <source src={m.url} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={m.url}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{m.title}</p>
                    <p className="text-xs text-slate-400">
                      {m.type} · {m.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteMediaItem(m.id)}
                    aria-label={`Remover ${m.title}`}
                    className="p-1.5 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: RESERVATIONS */}
      {tab === 'reservations' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Pedidos de Reserva
          </h2>
          {reservations.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-[#12161F] p-8 text-sm text-slate-300">
              Ainda não existem reservas submetidas.
            </p>
          ) : (
            <div className="space-y-3">
              {reservations.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-white/10 bg-[#12161F] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#F5B82E]">
                      <span>{r.date}</span>
                      <span>·</span>
                      <span>{r.time}</span>
                      <span>·</span>
                      <span>{r.guests} pessoas</span>
                      <span>·</span>
                      <span className="uppercase">{r.status}</span>
                    </div>
                    <h3 className="text-base font-semibold text-white">{r.guestName}</h3>
                    <p className="text-xs text-slate-300">
                      Tel: {r.guestPhone} {r.guestEmail ? `· ${r.guestEmail}` : ''} ·{' '}
                      {r.seatingPreference || 'Salão'}
                    </p>
                    {r.notes && <p className="text-xs text-slate-400 italic">{r.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void updateReservationStatus(r.id, 'confirmed')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-900/50 border border-emerald-700/60 text-xs text-emerald-200 hover:bg-emerald-800/60"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateReservationStatus(r.id, 'cancelled')}
                      className="px-3 py-1.5 rounded-lg bg-amber-900/40 border border-amber-700/60 text-xs text-amber-200"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteReservation(r.id)}
                      className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-red-400"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: CONTACT INBOX */}
      {tab === 'inbox' && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Mensagens de Contacto
          </h2>
          {contactMessages.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-[#12161F] p-8 text-sm text-slate-300">
              Nenhuma mensagem recebida até ao momento.
            </p>
          ) : (
            <div className="space-y-3">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-xl border border-white/10 bg-[#12161F] p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#F5B82E] uppercase">{msg.status}</p>
                      <h3 className="text-base font-semibold text-white">
                        {msg.subject} — {msg.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => void updateContactStatus(msg.id, 'replied')}
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-[#F5B82E]"
                      >
                        Marcar Respondida
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteContactMessage(msg.id)}
                        className="px-3 py-1.5 rounded-lg border border-white/15 text-red-400"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 pt-2 border-t border-white/10">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: RESTAURANT SETTINGS & BANNERS */}
      {tab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try {
              await updateSettings(settingsForm);
              notify('Informações do restaurante e banners atualizados com sucesso.');
            } finally {
              setBusy(false);
            }
          }}
          className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-6"
        >
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Informações do Restaurante, Horários &amp; Banners
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Nome do Restaurante *</label>
              <input
                type="text"
                required
                value={settingsForm.name}
                onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Slogan / Tagline</label>
              <input
                type="text"
                value={settingsForm.tagline}
                onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Telefone *</label>
              <input
                type="text"
                required
                value={settingsForm.phone}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">WhatsApp (somente dígitos) *</label>
              <input
                type="text"
                required
                value={settingsForm.whatsapp}
                onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Endereço *</label>
              <input
                type="text"
                required
                value={settingsForm.address}
                onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Ponto de Referência</label>
              <input
                type="text"
                value={settingsForm.addressNote}
                onChange={(e) => setSettingsForm({ ...settingsForm, addressNote: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-300 mb-1">Horário de Funcionamento *</label>
              <input
                type="text"
                required
                value={settingsForm.openingHours}
                onChange={(e) => setSettingsForm({ ...settingsForm, openingHours: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Título do Hero</label>
              <input
                type="text"
                value={settingsForm.heroHeadline}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Vídeo do Hero (URL MP4)</label>
              <input
                type="text"
                value={settingsForm.heroVideoUrl}
                onChange={(e) => setSettingsForm({ ...settingsForm, heroVideoUrl: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-slate-300 mb-1">Subtítulo do Hero</label>
              <textarea
                rows={2}
                value={settingsForm.heroSubheadline}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, heroSubheadline: e.target.value })
                }
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2 flex flex-col sm:flex-row gap-4 items-start sm:items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs text-slate-300 mb-1">Faixa Promocional</label>
                <input
                  type="text"
                  value={settingsForm.promoBannerText}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, promoBannerText: e.target.value })
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3.5 py-2 text-sm text-white"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs pb-2">
                <input
                  type="checkbox"
                  checked={settingsForm.promoBannerActive}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, promoBannerActive: e.target.checked })
                  }
                  className="accent-[#F5B82E]"
                />
                Mostrar Banner no Topo
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md hover:bg-[#B91C1C]"
          >
            <Save className="w-4 h-4" />
            Guardar Alterações
          </button>
        </form>
      )}

      {/* TAB 7: TESTIMONIALS & ADMIN TEAM */}
      {tab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Testimonials */}
          <div className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Testemunhos de Clientes
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newTestimonialName || !newTestimonialQuote) return;
                await saveTestimonial({
                  authorName: newTestimonialName,
                  authorRole: newTestimonialRole,
                  quote: newTestimonialQuote,
                  dishTag: newTestimonialDish,
                  rating: 5,
                  featured: true,
                });
                setNewTestimonialName('');
                setNewTestimonialRole('');
                setNewTestimonialQuote('');
                setNewTestimonialDish('');
                notify('Testemunho publicado.');
              }}
              className="space-y-3 border-b border-white/10 pb-5"
            >
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Nome do cliente *"
                  value={newTestimonialName}
                  onChange={(e) => setNewTestimonialName(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Cargo / Bairro"
                  value={newTestimonialRole}
                  onChange={(e) => setNewTestimonialRole(e.target.value)}
                  className="rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                />
              </div>
              <input
                type="text"
                placeholder="Prato mencionado (opcional)"
                value={newTestimonialDish}
                onChange={(e) => setNewTestimonialDish(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={2}
                required
                placeholder="Opinião do cliente *"
                value={newTestimonialQuote}
                onChange={(e) => setNewTestimonialQuote(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
              >
                Adicionar Testemunho
              </button>
            </form>

            <div className="space-y-3">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-lg border border-white/10 bg-[#0B0D11] p-3.5 flex justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {t.authorName} · {t.authorRole}
                    </p>
                    <p className="text-xs text-slate-300 mt-1">{t.quote}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteTestimonial(t.id)}
                    className="text-xs text-red-400 shrink-0"
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Admin Team RBAC */}
          <div className="rounded-xl border border-white/10 bg-[#12161F] p-6 space-y-5">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Equipa Administrativa (RBAC)
            </h2>
            <p className="text-xs text-slate-300">
              Proprietário principal autorizado:{' '}
              <span className="text-[#F5B82E]">HojipJunior@gmail.com</span>. Adicione UIDs de
              gestores verificados abaixo.
            </p>

            {adminRole === 'owner' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await addAdminUser(newAdminUid, newAdminEmail, newAdminName, 'manager');
                  setNewAdminUid('');
                  setNewAdminEmail('');
                  setNewAdminName('');
                  notify('Gestor autorizado adicionado.');
                }}
                className="space-y-3 border-b border-white/10 pb-5"
              >
                <input
                  type="text"
                  required
                  placeholder="Firebase Auth UID do gestor *"
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    placeholder="Email verificado *"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    className="rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Nome"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    className="rounded-lg border border-white/15 bg-[#0B0D11] px-3 py-2 text-xs text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#DC2626] text-white font-display text-xs font-bold uppercase tracking-wider rounded-md"
                >
                  Autorizar Gestor
                </button>
              </form>
            )}

            <div className="space-y-2">
              {admins.length === 0 ? (
                <p className="text-xs text-slate-400">Nenhum gestor adicional registado.</p>
              ) : (
                admins.map((a) => (
                  <div
                    key={a.uid}
                    className="rounded-lg border border-white/10 bg-[#0B0D11] p-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{a.displayName || a.email}</p>
                      <p className="text-slate-400">
                        {a.email} · {a.role}
                      </p>
                    </div>
                    {adminRole === 'owner' && (
                      <button
                        type="button"
                        onClick={() => void removeAdminUser(a.uid)}
                        className="text-red-400"
                      >
                        Revogar
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
