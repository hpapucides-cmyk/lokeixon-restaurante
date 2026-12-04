import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  INITIAL_CATEGORIES,
  INITIAL_MEDIA,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_TESTIMONIALS,
} from '../data/lokeixonSeed';
import type {
  AdminUserRecord,
  CartItem,
  ContactMessage,
  MediaItem,
  MenuCategory,
  MenuProduct,
  PageRoute,
  Reservation,
  RestaurantSettings,
  Testimonial,
} from '../types';

const BOOTSTRAPPED_ADMIN_EMAIL = 'HojipJunior@gmail.com';
const CART_STORAGE_KEY = 'lokeixon_cart_v1';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 75) || 'categoria';
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clampStr(val: string | undefined, max: number): string {
  return (val || '').trim().slice(0, max);
}

interface RestaurantContextValue {
  // Navigation
  route: PageRoute;
  selectedProductId: string | null;
  navigate: (route: PageRoute, productId?: string | null) => void;

  // Data
  settings: RestaurantSettings;
  categories: MenuCategory[];
  products: MenuProduct[];
  media: MediaItem[];
  testimonials: Testimonial[];
  reservations: Reservation[];
  contactMessages: ContactMessage[];
  admins: AdminUserRecord[];
  isUsingSeedFallback: boolean;
  dataLoading: boolean;

  // Cart
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: MenuProduct, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  buildWhatsAppOrderUrl: (customerName?: string, deliveryAddress?: string, notes?: string) => string;

  // Auth & Admin
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adminRole: 'owner' | 'manager' | null;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;

  // Public submissions
  submitReservation: (payload: Omit<Reservation, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  submitContactMessage: (payload: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => Promise<void>;

  // Admin CRUD
  seedInitialDatabase: () => Promise<void>;
  updateSettings: (next: RestaurantSettings) => Promise<void>;
  saveCategory: (cat: Partial<MenuCategory> & { name: string }) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveProduct: (prod: Partial<MenuProduct> & { name: string; categoryId: string; price: number }) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveMediaItem: (item: Partial<MediaItem> & { title: string; type: 'image' | 'video'; category: MediaItem['category']; url: string }) => Promise<void>;
  deleteMediaItem: (id: string) => Promise<void>;
  saveTestimonial: (t: Partial<Testimonial> & { authorName: string; quote: string; rating: number }) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  updateReservationStatus: (id: string, status: Reservation['status'], notes?: string) => Promise<void>;
  deleteReservation: (id: string) => Promise<void>;
  updateContactStatus: (id: string, status: ContactMessage['status']) => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;
  addAdminUser: (uid: string, email: string, displayName: string, role: 'owner' | 'manager') => Promise<void>;
  removeAdminUser: (uid: string) => Promise<void>;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

const ROUTE_TITLES: Record<PageRoute, string> = {
  home: 'Lokeixon Restaurante & Bar – Na Brasa & Menu da Semana',
  menu: 'Menu Digital – Lokeixon Restaurante & Bar',
  product: 'Detalhes do Prato – Lokeixon Restaurante & Bar',
  specialities: 'Especialidades da Casa – Lokeixon Restaurante & Bar',
  gallery: 'Galeria & Vídeos – Lokeixon Restaurante & Bar',
  about: 'Sobre Nós – Lokeixon Restaurante & Bar',
  reservations: 'Reservas de Mesa – Lokeixon Restaurante & Bar',
  contact: 'Contacto & Localização – Lokeixon Restaurante & Bar',
  'admin-login': 'Acesso Administrativo – Lokeixon Restaurante & Bar',
  admin: 'Painel de Gestão – Lokeixon Restaurante & Bar',
};

function parseHashRoute(): { route: PageRoute; productId: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { route: 'home', productId: null };
  const [seg, id] = hash.split('/');
  const validRoutes: PageRoute[] = [
    'home',
    'menu',
    'product',
    'specialities',
    'gallery',
    'about',
    'reservations',
    'contact',
    'admin-login',
    'admin',
  ];
  if (seg === 'product' && id) {
    return { route: 'product', productId: decodeURIComponent(id) };
  }
  if (validRoutes.includes(seg as PageRoute)) {
    return { route: seg as PageRoute, productId: null };
  }
  return { route: 'home', productId: null };
}

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = parseHashRoute();
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initial.productId);

  const [dbSettings, setDbSettings] = useState<RestaurantSettings | null>(null);
  const [dbCategories, setDbCategories] = useState<MenuCategory[] | null>(null);
  const [dbProducts, setDbProducts] = useState<MenuProduct[] | null>(null);
  const [dbMedia, setDbMedia] = useState<MediaItem[] | null>(null);
  const [dbTestimonials, setDbTestimonials] = useState<Testimonial[] | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminRole, setAdminRole] = useState<'owner' | 'manager' | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  // Sync hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      setSelectedProductId(parsed.productId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route] || ROUTE_TITLES.home;
  }, [route]);

  const navigate = useCallback((nextRoute: PageRoute, productId: string | null = null) => {
    const targetHash =
      nextRoute === 'product' && productId
        ? `#/product/${encodeURIComponent(productId)}`
        : nextRoute === 'home'
        ? '#/'
        : `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(nextRoute);
      setSelectedProductId(productId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  // Auth listener & Admin RBAC resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setAdminRole(null);
        setAuthReady(true);
        return;
      }

      if (
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase() &&
        firebaseUser.emailVerified
      ) {
        setAdminRole('owner');
        setAuthReady(true);
        return;
      }

      if (firebaseUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          if (adminSnap.exists()) {
            const data = adminSnap.data() as { role?: 'owner' | 'manager' };
            setAdminRole(data.role || 'manager');
          } else {
            setAdminRole(null);
          }
        } catch {
          setAdminRole(null);
        }
      } else {
        setAdminRole(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAdmin = Boolean(user && adminRole);

  // Public Firestore listeners
  useEffect(() => {
    let settledCount = 0;
    const markLoaded = () => {
      settledCount += 1;
      if (settledCount >= 3) setDataLoading(false);
    };

    const unsubSettings = onSnapshot(
      doc(db, 'settings', 'main'),
      (snap) => {
        setDbSettings(snap.exists() ? (snap.data() as RestaurantSettings) : null);
        markLoaded();
      },
      (error) => {
        console.warn('Settings listener warning:', error.message);
        markLoaded();
      }
    );

    const unsubCats = onSnapshot(
      query(collection(db, 'categories'), orderBy('sortOrder', 'asc')),
      (snap) => {
        setDbCategories(
          snap.empty
            ? null
            : snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuCategory, 'id'>) }))
        );
        markLoaded();
      },
      (error) => {
        console.warn('Categories listener warning:', error.message);
        markLoaded();
      }
    );

    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), orderBy('sortOrder', 'asc')),
      (snap) => {
        setDbProducts(
          snap.empty
            ? null
            : snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuProduct, 'id'>) }))
        );
        markLoaded();
      },
      (error) => {
        console.warn('Products listener warning:', error.message);
        markLoaded();
      }
    );

    const unsubMedia = onSnapshot(
      query(collection(db, 'media'), orderBy('sortOrder', 'asc')),
      (snap) => {
        setDbMedia(
          snap.empty
            ? null
            : snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaItem, 'id'>) }))
        );
      },
      (error) => {
        console.warn('Media listener warning:', error.message);
      }
    );

    const unsubTestimonials = onSnapshot(
      collection(db, 'testimonials'),
      (snap) => {
        setDbTestimonials(
          snap.empty
            ? null
            : snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimonial, 'id'>) }))
        );
      },
      (error) => {
        console.warn('Testimonials listener warning:', error.message);
      }
    );

    return () => {
      unsubSettings();
      unsubCats();
      unsubProducts();
      unsubMedia();
      unsubTestimonials();
    };
  }, []);

  // Admin-only listeners (strictly gated on authReady && isAdmin)
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setReservations([]);
      setContactMessages([]);
      setAdmins([]);
      return;
    }

    const unsubRes = onSnapshot(
      query(collection(db, 'reservations'), orderBy('createdAt', 'desc')),
      (snap) => {
        setReservations(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Reservation, 'id'>) }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reservations');
      }
    );

    const unsubContacts = onSnapshot(
      query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc')),
      (snap) => {
        setContactMessages(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'contactMessages');
      }
    );

    const unsubAdmins = onSnapshot(
      collection(db, 'admins'),
      (snap) => {
        setAdmins(
          snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<AdminUserRecord, 'uid'>) }))
        );
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'admins');
      }
    );

    return () => {
      unsubRes();
      unsubContacts();
      unsubAdmins();
    };
  }, [authReady, isAdmin]);

  const settings = dbSettings || INITIAL_SETTINGS;
  const categories = dbCategories || INITIAL_CATEGORIES;
  const products = dbProducts || INITIAL_PRODUCTS;
  const media = dbMedia || INITIAL_MEDIA;
  const testimonials = dbTestimonials || INITIAL_TESTIMONIALS;
  const isUsingSeedFallback = !dbProducts || !dbCategories;

  // Cart operations
  const addToCart = useCallback((product: MenuProduct, quantity = 1) => {
    if (!product.available) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () =>
      cart.reduce((sum, i) => {
        const unitPrice = i.product.isPromo && i.product.promoPrice ? i.product.promoPrice : i.product.price;
        return sum + unitPrice * i.quantity;
      }, 0),
    [cart]
  );

  const buildWhatsAppOrderUrl = useCallback(
    (customerName = '', deliveryAddress = '', notes = '') => {
      const phone = settings.whatsapp.replace(/\D/g, '') || '258862334503';
      const lines = [
        `*Nova Encomenda – ${settings.name}*`,
        '',
        ...cart.map((item) => {
          const unitPrice =
            item.product.isPromo && item.product.promoPrice ? item.product.promoPrice : item.product.price;
          return `• ${item.quantity}x ${item.product.name} (${unitPrice * item.quantity} ${item.product.currency})`;
        }),
        '',
        `*Total: ${cartTotal} MT*`,
      ];
      if (customerName) lines.push(`Cliente: ${customerName}`);
      if (deliveryAddress) lines.push(`Entrega / Mesa: ${deliveryAddress}`);
      if (notes) lines.push(`Observações: ${notes}`);
      return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
    },
    [cart, cartTotal, settings.name, settings.whatsapp]
  );

  // Auth methods
  const loginWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const registerWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await sendEmailVerification(cred.user);
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  // Public guest submissions
  const submitReservation = useCallback(
    async (payload: Omit<Reservation, 'id' | 'status' | 'createdAt'>) => {
      const id = makeSafeId('res');
      const data: Record<string, unknown> = {
        guestName: clampStr(payload.guestName, 100),
        guestPhone: clampStr(payload.guestPhone, 30),
        date: clampStr(payload.date, 20),
        time: clampStr(payload.time, 10),
        guests: Math.max(1, Math.min(40, Number(payload.guests) || 2)),
        status: 'pending',
        createdAt: serverTimestamp(),
      };
      if (payload.guestEmail?.trim()) data.guestEmail = clampStr(payload.guestEmail, 120);
      if (payload.seatingPreference?.trim()) data.seatingPreference = clampStr(payload.seatingPreference, 60);
      if (payload.notes?.trim()) data.notes = clampStr(payload.notes, 500);

      try {
        await setDoc(doc(db, 'reservations', id), data);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `reservations/${id}`);
      }
    },
    []
  );

  const submitContactMessage = useCallback(
    async (payload: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => {
      const id = makeSafeId('msg');
      const data: Record<string, unknown> = {
        name: clampStr(payload.name, 100),
        email: clampStr(payload.email, 120),
        subject: clampStr(payload.subject, 120),
        message: clampStr(payload.message, 1500),
        status: 'unread',
        createdAt: serverTimestamp(),
      };
      if (payload.phone?.trim()) data.phone = clampStr(payload.phone, 30);

      try {
        await setDoc(doc(db, 'contactMessages', id), data);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
      }
    },
    []
  );

  // Admin seeding & CRUD
  const seedInitialDatabase = useCallback(async () => {
    const batch = writeBatch(db);
    batch.set(doc(db, 'settings', 'main'), {
      ...INITIAL_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    for (const cat of INITIAL_CATEGORIES) {
      batch.set(doc(db, 'categories', cat.id), {
        name: cat.name,
        slug: cat.slug,
        dayLabel: cat.dayLabel || '',
        description: cat.description || '',
        sortOrder: cat.sortOrder,
        active: cat.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const prod of INITIAL_PRODUCTS) {
      const prodData: Record<string, unknown> = {
        name: prod.name,
        categoryId: prod.categoryId,
        categoryName: prod.categoryName,
        dayLabel: prod.dayLabel || '',
        description: prod.description,
        ingredients: prod.ingredients,
        price: prod.price,
        currency: prod.currency,
        imageUrl: prod.imageUrl || '',
        videoUrl: prod.videoUrl || '',
        modelType: prod.modelType,
        isSpeciality: prod.isSpeciality,
        isPopular: prod.isPopular,
        isNew: prod.isNew,
        isRecommended: prod.isRecommended,
        isPromo: prod.isPromo,
        available: prod.available,
        sortOrder: prod.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (prod.promoLabel) prodData.promoLabel = prod.promoLabel;
      if (prod.promoPrice) prodData.promoPrice = prod.promoPrice;
      batch.set(doc(db, 'products', prod.id), prodData);
    }
    for (const item of INITIAL_MEDIA) {
      batch.set(doc(db, 'media', item.id), {
        title: item.title,
        caption: item.caption || '',
        type: item.type,
        category: item.category,
        url: item.url,
        thumbnailUrl: item.thumbnailUrl || '',
        featured: item.featured,
        sortOrder: item.sortOrder || 1,
        createdAt: serverTimestamp(),
      });
    }
    for (const t of INITIAL_TESTIMONIALS) {
      batch.set(doc(db, 'testimonials', t.id), {
        authorName: t.authorName,
        authorRole: t.authorRole || '',
        rating: t.rating,
        quote: t.quote,
        dishTag: t.dishTag || '',
        featured: t.featured,
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
    }
  }, []);

  const updateSettings = useCallback(async (next: RestaurantSettings) => {
    const payload = {
      name: clampStr(next.name, 100),
      tagline: clampStr(next.tagline, 160),
      description: clampStr(next.description, 1200),
      phone: clampStr(next.phone, 40),
      whatsapp: clampStr(next.whatsapp, 30),
      email: clampStr(next.email, 120),
      address: clampStr(next.address, 200),
      addressNote: clampStr(next.addressNote, 200),
      city: clampStr(next.city, 100),
      mapLat: Number(next.mapLat) || -25.9669,
      mapLng: Number(next.mapLng) || 32.5784,
      openingHours: clampStr(next.openingHours, 400),
      heroHeadline: clampStr(next.heroHeadline, 140),
      heroSubheadline: clampStr(next.heroSubheadline, 300),
      heroVideoUrl: clampStr(next.heroVideoUrl, 600),
      promoBannerText: clampStr(next.promoBannerText, 200),
      promoBannerActive: Boolean(next.promoBannerActive),
      instagramHandle: clampStr(next.instagramHandle, 120),
      instagramUrl: clampStr(next.instagramUrl, 300),
      facebookUrl: clampStr(next.facebookUrl, 300),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'settings', 'main'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/main');
    }
  }, []);

  const saveCategory = useCallback(
    async (cat: Partial<MenuCategory> & { name: string }) => {
      const id = cat.id || makeSafeId('cat');
      const isUpdate = Boolean(cat.id && dbCategories?.some((c) => c.id === cat.id));
      const base = {
        name: clampStr(cat.name, 80),
        slug: slugify(cat.slug || cat.name),
        dayLabel: clampStr(cat.dayLabel, 60),
        description: clampStr(cat.description, 300),
        sortOrder: Number(cat.sortOrder) || categories.length + 1,
        active: cat.active !== undefined ? Boolean(cat.active) : true,
        updatedAt: serverTimestamp(),
      };
      try {
        if (isUpdate) {
          await updateDoc(doc(db, 'categories', id), base);
        } else {
          await setDoc(doc(db, 'categories', id), { ...base, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `categories/${id}`);
      }
    },
    [categories.length, dbCategories]
  );

  const deleteCategory = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
    }
  }, []);

  const saveProduct = useCallback(
    async (prod: Partial<MenuProduct> & { name: string; categoryId: string; price: number }) => {
      const id = prod.id || makeSafeId('prod');
      const isUpdate = Boolean(prod.id && dbProducts?.some((p) => p.id === prod.id));
      const cat = categories.find((c) => c.id === prod.categoryId);
      const ingredients = (prod.ingredients || [])
        .map((s) => clampStr(s, 80))
        .filter(Boolean)
        .slice(0, 20);

      const base: Record<string, unknown> = {
        name: clampStr(prod.name, 120),
        categoryId: prod.categoryId,
        categoryName: clampStr(prod.categoryName || cat?.name || 'Menu', 80),
        dayLabel: clampStr(prod.dayLabel || cat?.dayLabel || cat?.name || '', 60),
        description: clampStr(prod.description, 800),
        ingredients,
        price: Math.max(1, Number(prod.price) || 1),
        currency: clampStr(prod.currency || 'MT', 10),
        imageUrl: clampStr(prod.imageUrl, 650000),
        videoUrl: clampStr(prod.videoUrl, 600),
        modelType: prod.modelType || 'steak_plate',
        isSpeciality: Boolean(prod.isSpeciality),
        isPopular: Boolean(prod.isPopular),
        isNew: Boolean(prod.isNew),
        isRecommended: Boolean(prod.isRecommended),
        isPromo: Boolean(prod.isPromo),
        promoLabel: clampStr(prod.promoLabel, 80),
        available: prod.available !== undefined ? Boolean(prod.available) : true,
        sortOrder: Number(prod.sortOrder) || products.length + 1,
        updatedAt: serverTimestamp(),
      };
      if (prod.promoPrice && Number(prod.promoPrice) > 0) {
        base.promoPrice = Number(prod.promoPrice);
      }

      try {
        if (isUpdate) {
          await updateDoc(doc(db, 'products', id), base);
        } else {
          await setDoc(doc(db, 'products', id), { ...base, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `products/${id}`);
      }
    },
    [categories, dbProducts, products.length]
  );

  const deleteProduct = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  }, []);

  const saveMediaItem = useCallback(
    async (item: Partial<MediaItem> & { title: string; type: 'image' | 'video'; category: MediaItem['category']; url: string }) => {
      const id = item.id || makeSafeId('media');
      const isUpdate = Boolean(item.id && dbMedia?.some((m) => m.id === item.id));
      const base = {
        title: clampStr(item.title, 120),
        caption: clampStr(item.caption, 300),
        type: item.type,
        category: item.category,
        url: clampStr(item.url, 650000),
        thumbnailUrl: clampStr(item.thumbnailUrl, 650000),
        featured: Boolean(item.featured),
        sortOrder: Number(item.sortOrder) || media.length + 1,
      };
      try {
        if (isUpdate) {
          await updateDoc(doc(db, 'media', id), base);
        } else {
          await setDoc(doc(db, 'media', id), { ...base, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `media/${id}`);
      }
    },
    [dbMedia, media.length]
  );

  const deleteMediaItem = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'media', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `media/${id}`);
    }
  }, []);

  const saveTestimonial = useCallback(
    async (t: Partial<Testimonial> & { authorName: string; quote: string; rating: number }) => {
      const id = t.id || makeSafeId('test');
      const isUpdate = Boolean(t.id && dbTestimonials?.some((item) => item.id === t.id));
      const base = {
        authorName: clampStr(t.authorName, 80),
        authorRole: clampStr(t.authorRole, 80),
        rating: Math.max(1, Math.min(5, Number(t.rating) || 5)),
        quote: clampStr(t.quote, 500),
        dishTag: clampStr(t.dishTag, 80),
        featured: t.featured !== undefined ? Boolean(t.featured) : true,
      };
      try {
        if (isUpdate) {
          await updateDoc(doc(db, 'testimonials', id), base);
        } else {
          await setDoc(doc(db, 'testimonials', id), { ...base, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `testimonials/${id}`);
      }
    },
    [dbTestimonials]
  );

  const deleteTestimonial = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'testimonials', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
    }
  }, []);

  const updateReservationStatus = useCallback(
    async (id: string, status: Reservation['status'], notes?: string) => {
      const payload: Record<string, unknown> = { status };
      if (notes !== undefined) payload.notes = clampStr(notes, 500);
      try {
        await updateDoc(doc(db, 'reservations', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `reservations/${id}`);
      }
    },
    []
  );

  const deleteReservation = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reservations', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reservations/${id}`);
    }
  }, []);

  const updateContactStatus = useCallback(async (id: string, status: ContactMessage['status']) => {
    try {
      await updateDoc(doc(db, 'contactMessages', id), { status });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
    }
  }, []);

  const deleteContactMessage = useCallback(async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contactMessages/${id}`);
    }
  }, []);

  const addAdminUser = useCallback(
    async (uid: string, email: string, displayName: string, role: 'owner' | 'manager') => {
      const safeUid = uid.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeUid) throw new Error('UID inválido.');
      try {
        await setDoc(doc(db, 'admins', safeUid), {
          email: clampStr(email, 120),
          displayName: clampStr(displayName, 80),
          role,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `admins/${safeUid}`);
      }
    },
    []
  );

  const removeAdminUser = useCallback(async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'admins', uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
    }
  }, []);

  const value: RestaurantContextValue = {
    route,
    selectedProductId,
    navigate,
    settings,
    categories,
    products,
    media,
    testimonials,
    reservations,
    contactMessages,
    admins,
    isUsingSeedFallback,
    dataLoading,
    cart,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
    buildWhatsAppOrderUrl,
    user,
    authReady,
    isAdmin,
    adminRole,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    requestPasswordReset,
    resendVerificationEmail,
    logout,
    submitReservation,
    submitContactMessage,
    seedInitialDatabase,
    updateSettings,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
    saveMediaItem,
    deleteMediaItem,
    saveTestimonial,
    deleteTestimonial,
    updateReservationStatus,
    deleteReservation,
    updateContactStatus,
    deleteContactMessage,
    addAdminUser,
    removeAdminUser,
  };

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>;
};

export function useRestaurant(): RestaurantContextValue {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error('useRestaurant must be used inside RestaurantProvider');
  return ctx;
}
