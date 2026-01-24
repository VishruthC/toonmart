import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingBag,
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Zap, 
  Star, 
  Menu, 
  X,
  Search,
  Package,
  Truck,
  ShieldCheck,
  CreditCard,
  ArrowLeft,
  CheckCircle,
  MapPin,
  User,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Globe,
  Settings,
  Edit3,
  Save,
  Palette,
  Phone,
  Mail,
  History,
  Box,
  AlertTriangle,
  Info,
  Check,
  Lock,
  Key,
  Unlock
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously,
  signInWithCustomToken, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  confirmPasswordReset
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  deleteDoc,
  getDoc,
  getDocs,
  writeBatch,
  updateDoc,
  addDoc,
  increment,
  query, 
  orderBy 
} from 'firebase/firestore';

// --- 1. FIREBASE CONFIGURATION ---
const firebaseConfig ={
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
let app, auth, db;
let isFirebaseReady = false;

try {
  if (firebaseConfig.apiKey && firebaseConfig.apiKey.length > 0) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    isFirebaseReady = true;
    console.log("Firebase connected successfully.");
  } else {
    console.warn("⚠️ FIREBASE NOT CONFIGURED: Demo mode active.");
  }
} catch (err) {
  console.warn("Error initializing Firebase:", err);
}

// --- 2. ASSETS & DATA ---

// A. Visual Icons Map (The "Assets")
const PRODUCT_ICONS = {
  'p1': <Zap className="w-24 h-24 text-white" />,
  'p2': <div className="w-24 h-24 rounded-full border-8 border-white bg-black shadow-inner"></div>,
  't3': <div className="text-8xl">🦗</div>,
  't4': <div className="text-8xl text-white font-black -rotate-45">Y</div>,
  'p3': <div className="text-8xl">🧲</div>,
  'p4': <div className="w-20 h-20 rounded-full bg-stone-300 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)]"></div>,
  'p6': <div className="text-5xl text-white font-black border-4 border-white p-2">1TON</div>,
  'tr4': <div className="w-24 h-16 bg-gray-800 border-dashed border-b-4 border-white transform skew-x-12"></div>,
  'tr5': <div className="text-8xl">🍯</div>,
  'tr6': <div className="text-8xl font-mono text-zinc-800 font-bold border-4 border-zinc-800 p-2">#</div>,
  'p7': <div className="font-black text-4xl text-white tracking-widest border-4 border-white px-2 py-1">TNT</div>,
  'ex2': <div className="w-16 h-16 rounded-full bg-lime-200 border-4 border-white shadow-lg"></div>,
  'ex3': <div className="text-8xl">🎁</div>,
  'p5': <div className="opacity-50 text-8xl">💨</div>,
  'p8': <div className="text-8xl">☂️</div>,
  'df3': <div className="text-6xl text-white font-bold border-4 border-white p-2">🧱</div>,
  'df4': <div className="text-8xl">🛡️</div>,
  'gd1': <div className="w-20 h-10 rounded-[100%] bg-slate-900 border-2 border-white transform scale-125"></div>,
  'gd2': <div className="text-8xl">🥽</div>,
  'gd3': <div className="text-8xl">🥊</div>,
  'gd4': <div className="text-8xl animate-spin">🌀</div>,
  'cn1': <div className="text-8xl">💊</div>,
  'cn2': <div className="text-8xl">🐦</div>,
  'cn3': <div className="text-8xl">💪</div>,
  'cn4': <div className="text-8xl">🍳</div>,
  'new1': <div className="text-8xl">🧨</div>,
  'new2': <div className="text-8xl">💣</div>,
  'new3': <div className="text-8xl">🔮</div>
};

// Available background colors for admin editor
const COLOR_OPTIONS = [
  'bg-red-400', 'bg-blue-300', 'bg-green-300', 'bg-yellow-300', 
  'bg-purple-400', 'bg-orange-400', 'bg-slate-800', 'bg-black',
  'bg-pink-400', 'bg-lime-400', 'bg-sky-200', 'bg-amber-600'
];

// B. Initial Data
const INITIAL_PRODUCTS_DATA = [
  { id: 'p1', name: 'Rocket Skates', category: 'Transportation', price: 499.99, description: 'Guaranteed to make you faster than a roadrunner!', details: "These ToonMart Rocket Skates utilize a patented twin-turbine propulsion system. Warning: Brakes not included.", color: 'bg-red-400', rating: 4.8, ratingSum: 48, ratingCount: 10, inStock: true, stock: 15, discount: 0, iconKey: 'p1' },
  { id: 'p2', name: 'Instant Tunnel', category: 'Transportation', price: 129.50, description: 'Paint it on any wall. Warning: Trains may exit.', details: "A bucket of hyper-realistic black paint. Simply apply to any solid surface to create an instant passageway.", color: 'bg-slate-800', rating: 4.5, ratingSum: 45, ratingCount: 10, inStock: true, stock: 8, discount: 10, iconKey: 'p2' },
  { id: 't3', name: 'Jet Pogo', category: 'Transportation', price: 249.99, description: 'Bounce over mountains in a single hop.', details: "Combines the fun of hopping with the terror of uncontrolled flight.", color: 'bg-orange-400', rating: 4.1, ratingSum: 41, ratingCount: 10, inStock: true, stock: 12, discount: 0, iconKey: 't3' },
  { id: 'p6', name: 'Anvil (Heavy)', category: 'Traps', price: 250.00, description: 'Standard issue. 500lbs. Gravity assisted.', details: "The classic. Made of solid iron. Aerodynamically designed to fall straight down.", color: 'bg-gray-700', rating: 5.0, ratingSum: 50, ratingCount: 10, inStock: true, stock: 50, discount: 0, iconKey: 'p6' },
  { id: 'p7', name: 'Classic TNT', category: 'Explosives', price: 75.00, description: 'Handle with care. Long fuse included.', details: "Red sticks of pure chaos. Guaranteed loud bang and smoky finish.", color: 'bg-red-500', rating: 4.7, ratingSum: 47, ratingCount: 10, inStock: false, stock: 0, discount: 5, iconKey: 'p7' },
  { id: 'cn2', name: 'Bird Seed', category: 'Consumables', price: 0.00, description: 'Irresistible to Roadrunners.', details: "A massive pile of high-quality seed. Place under a heavy object for best results.", color: 'bg-yellow-200', rating: 2.5, ratingSum: 25, ratingCount: 10, inStock: true, stock: 100, discount: 0, iconKey: 'cn2' },
];

// --- UI COMPONENTS ---
const Button = ({ children, onClick, variant = 'primary', className = '', disabled, type = 'button', ...props }) => {
  const baseStyle = "font-bold border-2 border-black rounded-xl transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center gap-2 whitespace-nowrap h-12 px-6";
  
  const variants = {
    primary: "bg-yellow-400 text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-300 disabled:bg-gray-300 disabled:text-gray-500",
    secondary: "bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-50 disabled:bg-gray-100",
    danger: "bg-pink-500 text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-pink-400",
    success: "bg-green-500 text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-green-400",
    icon: "p-2 bg-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:shadow-none h-auto w-auto"
  };

  const isIconBtn = variant === 'icon';
  const appliedStyle = isIconBtn ? `font-bold border-2 border-black rounded-xl transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none flex items-center justify-center gap-2 ${variants.icon}` : `${baseStyle} ${variants[variant]}`;

  return (
    <button 
      type={type}
      onClick={onClick} 
      className={`${appliedStyle} ${className} ${disabled ? 'cursor-not-allowed active:translate-x-0 active:translate-y-0 active:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]' : ''}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = '', onClick }) => (
  <div 
    className={`bg-white border-2 border-black rounded-2xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

const Badge = ({ children, color = 'bg-red-500 text-white' }) => (
  <span className={`${color} text-xs font-black px-2 py-0.5 rounded-full border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`}>
    {children}
  </span>
);

const InputField = ({ label, name, type = "text", value, onChange, required, textarea }) => (
  <div className="mb-4">
    <label className="block font-bold text-slate-700 mb-1 text-sm uppercase tracking-wider">{label}</label>
    {textarea ? (
      <textarea 
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        rows={3}
        className="w-full px-3 py-2 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all resize-none"
      />
    ) : (
      <input 
        type={type} 
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full px-3 py-2 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all" 
      />
    )}
  </div>
);

// --- TOAST NOTIFICATION SYSTEM ---
const ToastContainer = ({ toasts, removeToast }) => (
  <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
    {toasts.map(toast => (
      <div 
        key={toast.id} 
        onClick={toast.action}
        className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-w-[300px] animate-in slide-in-from-right-full duration-300 ${
          toast.type === 'error' ? 'bg-red-100 text-red-900' : 
          toast.type === 'success' ? 'bg-green-100 text-green-900' : 'bg-white text-slate-900'
        } ${toast.action ? 'cursor-pointer hover:bg-slate-50' : ''}`}
      >
        <div className={`p-2 rounded-full border-2 border-black ${
          toast.type === 'error' ? 'bg-red-400 text-white' : 
          toast.type === 'success' ? 'bg-green-400 text-white' : 'bg-yellow-400 text-black'
        }`}>
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5"/> : 
           toast.type === 'success' ? <Check className="w-5 h-5"/> : <Info className="w-5 h-5"/>}
        </div>
        <div className="flex-1">
          <h4 className="font-black uppercase text-sm mb-1">{toast.title}</h4>
          <p className="font-bold text-sm leading-tight opacity-90">{toast.message}</p>
        </div>
        <button onClick={(e) => { e.stopPropagation(); removeToast(toast.id); }} className="hover:bg-black/10 p-1 rounded"><X className="w-4 h-4"/></button>
      </div>
    ))}
  </div>
);

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border-4 border-black rounded-3xl p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-sm w-full animate-in zoom-in-95 duration-200">
        <h3 className="text-2xl font-black mb-2">{title}</h3>
        <p className="font-bold text-slate-600 mb-6">{message}</p>
        <div className="flex gap-4">
          <Button variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
          <Button variant="danger" onClick={onConfirm} className="flex-1">Confirm</Button>
        </div>
      </div>
    </div>
  );
};

const CartoonBox = () => (
  <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
    <style>{`
      .cube-scene { width: 140px; height: 140px; perspective: 800px; }
      .cube { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; transform: rotateX(-15deg) rotateY(35deg); animation: float-box 4s ease-in-out infinite; }
      .cube-face { position: absolute; width: 140px; height: 140px; background: #d2b48c; border: 4px solid #5d4037; box-sizing: border-box; display: flex; align-items: center; justify-content: center; }
      .cf-front  { transform: translateZ(70px); }
      .cf-back   { transform: rotateY(180deg) translateZ(70px); }
      .cf-right  { transform: rotateY(90deg) translateZ(70px); }
      .cf-left   { transform: rotateY(-90deg) translateZ(70px); }
      .cf-top    { transform: rotateX(90deg) translateZ(70px); background: #e6cba0; }
      .cf-bottom { transform: rotateX(-90deg) translateZ(70px); background: #a18a65; }
      .tape-v { position: absolute; width: 30px; height: 100%; background: rgba(255, 255, 255, 0.3); border-left: 2px dashed rgba(93, 64, 55, 0.2); border-right: 2px dashed rgba(93, 64, 55, 0.2); }
      .tape-h { position: absolute; width: 100%; height: 30px; background: rgba(255, 255, 255, 0.3); }
      .sticker { width: 80px; height: 40px; background: #fff; border: 2px solid #5d4037; transform: rotate(-5deg); display: flex; align-items: center; justify-content: center; font-family: 'Courier New', monospace; font-weight: 900; font-size: 14px; color: #e74c3c; box-shadow: 2px 2px 0 rgba(0,0,0,0.1); }
      @keyframes float-box { 0%, 100% { transform: rotateX(-15deg) rotateY(35deg) translateY(0); } 50% { transform: rotateX(-15deg) rotateY(35deg) translateY(-15px); } }
    `}</style>
    <div className="cube-scene"><div className="cube"><div className="cube-face cf-front"><div className="tape-v"></div><div className="sticker">FRAGILE</div></div><div className="cube-face cf-back"></div><div className="cube-face cf-right"><div className="tape-h" style={{ top: '30%' }}></div></div><div className="cube-face cf-left"></div><div className="cube-face cf-top"><div className="tape-v"></div><div className="tape-h"></div></div><div className="cube-face cf-bottom"></div></div></div>
  </div>
);

// 3. MAIN APPLICATION COMPONENT
export default function App() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]); // New: Order History
  const [isUploading, setIsUploading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  
  // Navigation State
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lastPage, setLastPage] = useState('home');
  const [scrollPos, setScrollPos] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  
  // Toast State
  const [toasts, setToasts] = useState([]);

  // Confirm Modal State
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  // Add hover state for rating
  const [hoverRating, setHoverRating] = useState(0);
  const [forgotEmail, setForgotEmail] = useState(''); // State for forgot password email
  const [resetCode, setResetCode] = useState(null); // Code from URL

  // Admin Modal State
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', category: 'Traps', price: '', description: '', details: '', 
    color: 'bg-red-400', inStock: true, stock: 10, discount: 0, iconKey: 'p1'
  });

  // --- TOAST HELPER ---
  const addToast = (title, message, type = 'info', action = null) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, message, type, action }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

  // --- CONFIRM HELPER ---
  const requestConfirm = (title, message, onConfirm) => {
    setConfirmModal({
        isOpen: true,
        title,
        message,
        onConfirm: () => {
            onConfirm();
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
    });
  };

  // --- SAFEGUARD: AUTH STATE SYNC ---
  // This useEffect ensures that if there is no user, admin rights and cart are revoked immediately.
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      setCart([]);
      setIsLoggedIn(false);
    }
  }, [user]);

  // --- FIREBASE LOGIC ---
  useEffect(() => {
    document.title = "ToonMart";
    
    // Cleanup any lingering demo/local sessions to ensure fresh start
    localStorage.removeItem('toonmart_user'); 
    localStorage.removeItem('toonmart_cart');

    // DETECT PASSWORD RESET LINK FROM EMAIL
    // Firebase auth actions send 'mode' and 'oobCode' query parameters
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const oobCode = params.get('oobCode');

    if (mode === 'resetPassword' && oobCode) {
        setResetCode(oobCode);
        setCurrentPage('resetPassword');
        // Clean URL to look nicer
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    const initDemo = () => {
      console.log("Initializing Demo Mode: Sessions cleared.");
      setUser(null);
      setIsLoggedIn(false);
      setIsAdmin(false);
      setCart([]);
    };

    if (isFirebaseReady) {
      const initAuth = async () => {
        // FORCE SIGN OUT on initial load
        await signOut(auth).catch(() => {});
      };
      initAuth();
      
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        // CRITICAL FIX: Anonymous users are NOT considered "Logged In" for profile purposes
        // This prevents the blank profile issue.
        if (currentUser && !currentUser.isAnonymous) {
            setIsLoggedIn(true);
            // SIMPLE ADMIN CHECK: In a real app, use Custom Claims or Firestore User Role
            setIsAdmin(currentUser.email === 'admin@toonmart.com');
        } else {
            setIsLoggedIn(false);
            setIsAdmin(false);
            setCart([]);
        }
      });
      return () => unsubscribe();
    } else {
      initDemo();
    }
  }, []);

  // 2. Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      if (isFirebaseReady) {
        try {
          // Real-time listener for products
          const unsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
             const dbProducts = snapshot.docs.map(doc => {
              const data = doc.data();
              // Handle legacy data or new data
              const ratingSum = data.ratingSum || (data.rating ? data.rating * 10 : 0);
              const ratingCount = data.ratingCount || (data.rating ? 10 : 0);
              const calculatedRating = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : 0;

              return {
                ...data,
                id: doc.id,
                // Default stock to 0 if missing in old data
                stock: typeof data.stock === 'number' ? data.stock : (data.inStock ? 10 : 0),
                rating: calculatedRating,
                ratingSum: ratingSum,
                ratingCount: ratingCount,
                // Map the stored string key back to the React Component
                icon: PRODUCT_ICONS[data.iconKey] || PRODUCT_ICONS['p1'] || <div className="text-4xl">📦</div>
              };
            });
            setProducts(dbProducts);
            setLoading(false);
          });
          return () => unsubscribe();
        } catch (error) {
          console.error("Error fetching products:", error);
          setProducts([]); 
          setLoading(false);
        }
      } else {
        // Fallback for Demo Mode (No keys)
        // Simulate "Database" with local state if we edited it, otherwise initial
        if (products.length === 0) {
            const demoProducts = INITIAL_PRODUCTS_DATA.map(p => ({
            ...p,
            icon: PRODUCT_ICONS[p.iconKey] || PRODUCT_ICONS['p1']
            }));
            setProducts(demoProducts);
        }
        setLoading(false); 
      }
    };

    fetchProducts();
  }, [isFirebaseReady]);

  // 3. Fetch Orders (New)
  useEffect(() => {
    if (isFirebaseReady && user && !user.isAnonymous) {
        const q = query(collection(db, 'users', user.uid, 'orders'), orderBy('date', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const orderList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                date: doc.data().date?.toDate ? doc.data().date.toDate() : new Date(doc.data().date)
            }));
            setOrders(orderList);
        });
        return () => unsubscribe();
    } else {
        setOrders([]);
    }
  }, [user]);

  // 3. Admin: CRUD Operations
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      price: parseFloat(productForm.price),
      discount: parseFloat(productForm.discount),
      stock: parseInt(productForm.stock), // Inventory
      inStock: parseInt(productForm.stock) > 0, // Auto-derive
      // Initialize ratings if new
      ratingSum: editingProduct ? editingProduct.ratingSum : 0,
      ratingCount: editingProduct ? editingProduct.ratingCount : 0
    };

    if (isFirebaseReady) {
      try {
        if (editingProduct) {
          await updateDoc(doc(db, 'products', editingProduct.id), payload);
          addToast("Success!", "Product updated successfully.", "success");
        } else {
          await addDoc(collection(db, 'products'), payload);
          addToast("Success!", "New product added to inventory.", "success");
        }
      } catch (err) {
        addToast("Error", err.message, "error");
      }
    } else {
      // Local Demo Simulation
      setProducts(prev => {
        if (editingProduct) {
          return prev.map(p => p.id === editingProduct.id ? { ...payload, id: p.id, icon: PRODUCT_ICONS[payload.iconKey], rating: p.rating } : p);
        } else {
          const newId = 'local-' + Date.now();
          return [...prev, { ...payload, id: newId, icon: PRODUCT_ICONS[payload.iconKey], rating: 0 }];
        }
      });
      addToast("Demo Mode", "Product saved locally.", "success");
    }
    closeProductModal();
  };

  const deleteProduct = async (productId) => {
    requestConfirm("Delete Gadget?", "This will remove the item from the catalog permanently.", async () => {
        if (isFirebaseReady) {
          try {
            await deleteDoc(doc(db, 'products', productId));
            addToast("Deleted", "Product removed.", "success");
          } catch (err) {
            addToast("Error", err.message, "error");
          }
        } else {
          setProducts(prev => prev.filter(p => p.id !== productId));
          addToast("Demo Mode", "Product removed locally.", "info");
        }
    });
  };

  // --- RATING FUNCTION ---
  const handleRateProduct = async (userRating) => {
    if (!user) {
        addToast("Whoops!", "Please sign in to rate products!", "error");
        return;
    }
    
    if (isFirebaseReady) {
        try {
            const productRef = doc(db, 'products', selectedProduct.id);
            // Atomic update for average rating
            await updateDoc(productRef, { 
                ratingSum: increment(userRating),
                ratingCount: increment(1)
            });
            addToast("Thank You!", `You rated this product ${userRating} stars.`, "success");
        } catch (error) {
            console.error("Error rating product:", error);
            addToast("Error", "Failed to submit rating.", "error");
        }
    } else {
        // Demo Mode Calculation
        const newSum = (selectedProduct.ratingSum || 0) + userRating;
        const newCount = (selectedProduct.ratingCount || 0) + 1;
        const newAvg = (newSum / newCount).toFixed(1);
        
        setSelectedProduct(prev => ({ 
            ...prev, 
            ratingSum: newSum, 
            ratingCount: newCount,
            rating: newAvg 
        }));
        
        setProducts(prev => prev.map(p => 
            p.id === selectedProduct.id 
            ? { ...p, ratingSum: newSum, ratingCount: newCount, rating: newAvg } 
            : p
        ));
        addToast("Demo Rating", `New average: ${newAvg}`, "success");
    }
  };

  // --- PASSWORD RESET REQUEST ---
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
    if (!forgotEmail) {
       addToast("Required", "Please enter your email address first.", "error");
       return;
    }

    if (!isFirebaseReady) {
        // --- 1. SIMULATED EMAIL SENT ---
        addToast("Demo Mode", "Simulated email sent! Check console.", "success");
        console.log(`[DEMO] Password reset email sent to ${forgotEmail}`);
        
        // --- 2. ADD A BUTTON TO 'OPEN' THE EMAIL ---
        const toastId = Date.now() + 1;
        addToast("📧 New Email", "Click here to reset your password", "info", () => {
             removeToast(toastId);
             setCurrentPage('resetPassword');
        });
        return;
    }

    try {
      // Direct Firebase to redirect users BACK to this app after clicking the email link
      const actionCodeSettings = {
        url: window.location.href, // Points to current deployed URL
        handleCodeInApp: true,
      };
      await sendPasswordResetEmail(auth, forgotEmail, actionCodeSettings);
      addToast("Email Sent", "Check your inbox for password reset instructions.", "success");
      setCurrentPage('login'); 
      setForgotEmail('');
    } catch (error) {
      console.error("Reset password error:", error);
      addToast("Error", error.message, "error");
    }
  };
  
  // --- PASSWORD UPDATE (FINAL STEP) ---
  const handleUpdatePassword = async (e) => {
      e.preventDefault();
      const newPass = e.target.newPassword.value;
      const confirmPass = e.target.confirmPassword.value;

      if (newPass !== confirmPass) {
          addToast("Error", "Passwords do not match.", "error");
          return;
      }
      
      if(newPass.length < 6) {
          addToast("Weak Password", "Password must be at least 6 characters.", "error");
          return;
      }
      
      if (!isFirebaseReady) {
          addToast("Success", "Password updated successfully! Please login.", "success");
          setCurrentPage('login');
      } else {
          // Verify we have a code from the URL
          if (!resetCode) {
              addToast("Error", "Invalid or missing reset code.", "error");
              return;
          }
          
          try {
             await confirmPasswordReset(auth, resetCode, newPass);
             addToast("Success", "Password has been reset! Please log in.", "success");
             setCurrentPage('login');
             setResetCode(null);
          } catch(err) {
             addToast("Error", err.message, "error");
          }
      }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '', category: 'Traps', price: '', description: '', details: '', 
      color: 'bg-red-400', inStock: true, stock: 10, discount: 0, iconKey: 'p1'
    });
    setIsProductModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      details: product.details || '',
      color: product.color,
      inStock: product.inStock,
      stock: product.stock,
      discount: product.discount || 0,
      iconKey: product.iconKey || 'p1'
    });
    setIsProductModalOpen(true);
  };

  const closeProductModal = () => setIsProductModalOpen(false);

  // 4. Seed Database (Admin Only)
  const uploadDataToFirestore = async () => {
    if (!isFirebaseReady) return addToast("Config Error", "Firebase is not connected!", "error");
    
    requestConfirm("Seed Database?", "This will OVERWRITE your database with default products.", async () => {
        setIsUploading(true);
        try {
          const batch = writeBatch(db);
          INITIAL_PRODUCTS_DATA.forEach((product) => {
            const docRef = doc(db, 'products', product.id); 
            const { icon, ...productData } = product; 
            batch.set(docRef, productData);
          });
          await batch.commit();
          addToast("Database Seeded", "Default products loaded successfully.", "success");
        } catch (error) {
          console.error("Upload failed:", error);
          addToast("Error", error.message, "error");
        } finally {
          setIsUploading(false);
        }
    });
  };

  // --- 5. DATA SYNC (Cart Persistence) ---
  // A. Firebase: Listen to Real-time Cart Updates
  useEffect(() => {
    // Only sync if logged in (non-anonymous)
    if (isFirebaseReady && user && !user.isAnonymous) {
      const cartCollection = collection(db, 'users', user.uid, 'cart');
      const unsubscribe = onSnapshot(cartCollection, 
        (snapshot) => {
          const cartItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setCart(cartItems);
        },
        (error) => console.error("Cart sync error:", error)
      );
      return () => unsubscribe();
    } else {
        // If not logged in, cart is empty. No local storage fallback.
        setCart([]);
    }
  }, [user]);

  // --- CART OPERATIONS ---
  const addToCart = async (product, e) => {
    if (e) { e.stopPropagation(); e.preventDefault(); }
    
    if (!user) {
        addToast("Hold Up!", "Please sign in to start shopping.", "info");
        setCurrentPage('login');
        window.scrollTo(0, 0);
        return;
    }
    
    // Inventory Check (Frontend)
    const currentStock = product.stock || 0;
    const itemInCart = cart.find(i => i.productId === product.id);
    const quantityInCart = itemInCart ? itemInCart.quantity : 0;
    
    if (quantityInCart >= currentStock) {
        addToast("Out of Stock", "Sorry, we don't have any more of those!", "error");
        return;
    }

    if (!isFirebaseReady) {
        // Fallback for Demo Mode (No Keys) - Session only
        setCart(prev => {
            const existing = prev.find(item => item.productId === product.id);
            if (existing) {
                return prev.map(item => item.productId === product.id ? {...item, quantity: item.quantity + 1} : item);
            }
            return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1, id: 'local-' + Date.now() }];
        });
        setIsCartOpen(true);
        addToast("Added!", `${product.name} is in your cart.`, "success");
        return;
    }
    
    // Note: In production, use increment() for atomic updates
    try {
      const existingItem = cart.find(item => item.productId === product.id);
      const cartRef = collection(db, 'users', user.uid, 'cart');

      if (existingItem) {
        await setDoc(doc(cartRef, existingItem.id), {
          ...existingItem,
          quantity: increment(1)
        }, { merge: true });
      } else {
        const newItemRef = doc(cartRef);
        await setDoc(newItemRef, {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1
        });
      }
      setIsCartOpen(true);
      addToast("Added!", `${product.name} is in your cart.`, "success");
    } catch (error) {
      console.error("Error adding to cart:", error);
      addToast("Error", "Could not add item to cart.", "error");
    }
  };

  const removeFromCart = async (itemId) => {
    if (!isFirebaseReady) {
      setCart(prev => prev.filter(item => item.id !== itemId));
      return;
    }
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'cart', itemId));
  };

  const updateQuantity = async (itemId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }
    
    // Inventory Check (Adding)
    if (delta > 0 && isFirebaseReady) {
       // Ideally verify with DB, but for now rely on local state assumption of max stock
       // This is a simplification for a single file demo
    }

    if (!isFirebaseReady) {
      setCart(prev => prev.map(item => item.id === itemId ? {...item, quantity: newQty} : item));
      return;
    }
    if (!user) return;
    const itemRef = doc(db, 'users', user.uid, 'cart', itemId);
    await updateDoc(itemRef, { quantity: newQty });
  };

  // --- NAVIGATION & AUTH HELPERS ---
  const handleEmailAuth = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    
    if (!isFirebaseReady) {
      // Local Demo Simulation
      const fakeUser = { uid: 'demo-user-123', email: email };
      // We do NOT save to localStorage anymore for Demo users to prevent "stuck" state
      // localStorage.setItem('toonmart_user', JSON.stringify(fakeUser)); 
      setUser(fakeUser);
      setIsLoggedIn(true);
      setIsAdmin(email === 'admin@toonmart.com');
      setCurrentPage('home');
      addToast("Welcome Back!", "Signed in to demo mode.", "success");
      return;
    }

    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        addToast("Welcome Back!", "Successfully signed in.", "success");
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        addToast("Welcome!", "Account created successfully.", "success");
      }
      setIsLoggedIn(true);
      setCurrentPage('home');
    } catch (error) {
       addToast("Login Failed", error.message, "error");
    }
  };

  const handleGoogleLogin = async () => {
    if (!isFirebaseReady) {
      // Demo Mode
      const fakeUser = { 
        uid: 'demo-google-user', 
        email: 'demo-google@toonmart.com', 
        displayName: 'Wile E. Coyote', 
        photoURL: 'https://ui-avatars.com/api/?name=Wile+Coyote&background=random' 
      };
      setUser(fakeUser);
      setIsLoggedIn(true);
      setIsAdmin(false); 
      setCurrentPage('home');
      addToast("Welcome!", "Signed in with Google (Demo).", "success");
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      // Auth state listener in useEffect will handle the rest
      setIsLoggedIn(true);
      setCurrentPage('home');
      addToast("Welcome!", "Signed in with Google.", "success");
    } catch (error) {
      addToast("Login Error", error.message, "error");
    }
  };

  const handleLogout = async () => {
    // Clear everything first
    setIsLoggedIn(false);
    setIsAdmin(false);
    setUser(null);
    setCart([]); // Clear cart locally immediately
    setCurrentPage('home');

    if (isFirebaseReady) {
        await signOut(auth);
    } else {
        localStorage.removeItem('toonmart_user');
    }
    addToast("See Ya!", "You have been signed out.", "info");
  };

  // --- START CHECKOUT ---
  const startCheckout = () => {
    setIsCartOpen(false);
    if (!isLoggedIn) {
      setCurrentPage('login');
      window.scrollTo(0, 0);
      addToast("Sign In", "Please sign in to complete your order.", "info");
    } else {
      setOrderPlaced(false);
      setCurrentPage('checkout');
      window.scrollTo(0, 0);
    }
  };

  // --- PLACE ORDER ---
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (isFirebaseReady && user) {
        try {
            const batch = writeBatch(db);
            
            // 1. Create Order
            const orderRef = doc(collection(db, 'users', user.uid, 'orders'));
            const orderId = orderRef.id;
            batch.set(orderRef, {
                items: cart,
                total: cartTotal + 500, // Shipping hardcoded
                date: new Date(),
                status: 'Dropped' // Toon status
            });

            // 2. Decrement Stock & Clear Cart
            cart.forEach(item => {
                // Decrement Inventory
                const prodRef = doc(db, 'products', item.productId);
                batch.update(prodRef, {
                    stock: increment(-item.quantity),
                    // Optional: You could allow stock to go negative (backorder) or use transactions
                });

                // Clear Cart Item
                const cartItemRef = doc(db, 'users', user.uid, 'cart', item.id);
                batch.delete(cartItemRef);
            });
            
            await batch.commit();

            // 3. SEND EMAIL AUTOMATION (Requires 'Trigger Email' Extension)
            await addDoc(collection(db, 'mail'), {
                to: [user.email],
                message: {
                subject: `Order #${orderId.slice(-6).toUpperCase()} Confirmed! 📦`,
                html: `
                    <div style="font-family: 'Courier New', monospace; padding: 20px; border: 4px solid black; background-color: #fef3c7;">
                    <h1 style="color: #ef4444; font-weight: 900; text-transform: uppercase;">Order Placed!</h1>
                    <p><strong>Hi ${user.displayName || 'Schemer'},</strong></p>
                    <p>Your supplies for your next trap are on the way.</p>
                    <hr style="border: 2px solid black;" />
                    <h3>Receipt:</h3>
                    <ul style="list-style-type: square;">
                        ${cart.map(item => `<li><strong>${item.name}</strong> (x${item.quantity}) - $${item.price}</li>`).join('')}
                    </ul>
                    <p><strong>Shipping (Drop):</strong> $500.00</p>
                    <h2 style="background-color: #facc15; display: inline-block; padding: 5px; border: 2px solid black;">Total: $${(cartTotal + 500).toFixed(2)}</h2>
                    <hr style="border: 2px solid black;" />
                    <p style="font-size: 0.8em; color: #666;">ToonMart Inc. is not liable for gravity failures.</p>
                    </div>
                `
                }
            });
            addToast("Email Sent", `Confirmation sent to ${user.email}`, "success");

        } catch (error) {
            console.error("Error placing order:", error);
            addToast("Order Failed", error.message, "error");
            setLoading(false);
            return;
        }
    } else {
        // Demo
        const fakeOrder = { items: cart, total: cartTotal + 500, date: new Date(), status: 'Dropped', id: 'demo-'+Date.now() };
        setOrders(prev => [fakeOrder, ...prev]);
        setCart([]);
        addToast("Email Sent", `Confirmation simulated to ${user.email}`, "success");
    }

    setLoading(false);
    setOrderPlaced(true);
    
    // After 3 seconds, go home
    setTimeout(() => {
        setOrderPlaced(false);
        setCurrentPage('home'); // Redirect to home OR maybe orders page
        addToast("Kaboom!", "Your package is on the way.", "success");
    }, 3000);
  };

  // --- DERIVED STATE ---
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
        return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, activeCategory]);

  // --- RENDER HELPERS ---
  const renderProductCard = (product) => (
    <Card 
      key={product.id} 
      className="flex flex-col h-full group relative hover:translate-y-[-4px] transition-transform"
      onClick={() => {
        setSelectedProduct(product);
        setCurrentPage('details');
        window.scrollTo(0, 0);
      }}
    >
      {/* Admin Controls Overlay */}
      {isAdmin && (
        <div className="absolute top-2 right-2 z-30 flex gap-2" onClick={(e) => e.stopPropagation()}>
             <button 
                onClick={() => openEditModal(product)}
                className="bg-blue-500 text-white p-2 rounded-lg border-2 border-black hover:bg-blue-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
             >
                <Edit3 className="w-4 h-4" />
             </button>
             <button 
                onClick={() => deleteProduct(product.id)}
                className="bg-red-500 text-white p-2 rounded-lg border-2 border-black hover:bg-red-600 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
             >
                <Trash2 className="w-4 h-4" />
             </button>
        </div>
      )}

      {/* Stock Overlay - Checks numeric stock OR boolean flag */}
      {(product.stock <= 0 || !product.inStock) && (
        <div className="absolute inset-0 bg-white/60 z-10 flex items-center justify-center backdrop-blur-[2px] pointer-events-none">
          <div className="bg-red-500 text-white font-black text-2xl px-6 py-2 border-4 border-black transform -rotate-12 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            OUT OF STOCK
          </div>
        </div>
      )}
      {product.discount > 0 && (
        <div className="absolute top-4 left-4 z-20">
           <Badge color="bg-green-500 text-white text-lg px-3 py-1 animate-pulse">
             {product.discount}% OFF!
           </Badge>
        </div>
      )}
      <div className={`h-48 ${product.color} border-b-2 border-black flex items-center justify-center relative overflow-hidden`}>
        <div className="transform transition-transform group-hover:scale-110 duration-300">
          {product.icon}
        </div>
        <div className="absolute top-3 right-3">
          <Badge color="bg-white text-black"><Star className="w-3 h-3 inline mr-1 fill-yellow-400 text-yellow-400"/> {product.rating}</Badge>
        </div>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-black leading-tight">{product.name}</h3>
          <div className="text-right">
            {product.discount > 0 ? (
              <>
                <span className="block text-xs text-red-500 line-through font-bold">${product.price}</span>
                <span className="font-bold text-lg text-green-600">${(product.price * (1 - product.discount/100)).toFixed(2)}</span>
              </>
            ) : (
              <span className="font-bold text-lg">${product.price}</span>
            )}
          </div>
        </div>
        
        {/* STOCK DISPLAY */}
        <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{product.category}</span>
            {(product.stock > 0 && product.inStock) && (
                <span className={`text-xs font-black px-2 py-1 rounded-full border border-black ${product.stock < 5 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
                    {product.stock} Left
                </span>
            )}
        </div>

        <p className="text-slate-600 font-medium text-sm mb-6 flex-1 line-clamp-2">{product.description}</p>
        
        <Button 
          onClick={(e) => addToCart(product, e)} 
          className="w-full py-3 text-lg"
          disabled={product.stock <= 0 || !product.inStock}
        >
          {product.stock > 0 && product.inStock ? <><Plus className="w-5 h-5" /> Add to Cart</> : 'Unavailable'}
        </Button>
      </div>
    </Card>
  );

  // --- LOADING SCREEN ---
  if (loading) {
    return (
      <div className="min-h-screen bg-blue-300 flex items-center justify-center">
        <div className="animate-bounce text-4xl font-black text-white drop-shadow-[4px_4px_0px_#000]">
          LOADING TOONS...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sky-100 font-sans text-slate-900 selection:bg-pink-300 flex flex-col">
      
      {/* GLOBAL TOAST CONTAINER */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            onClick={toast.action}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-w-[300px] animate-in slide-in-from-right-full duration-300 ${
              toast.type === 'error' ? 'bg-red-100 text-red-900' : 
              toast.type === 'success' ? 'bg-green-100 text-green-900' : 'bg-white text-slate-900'
            } ${toast.action ? 'cursor-pointer hover:bg-slate-50' : ''}`}
          >
            <div className={`p-2 rounded-full border-2 border-black ${
              toast.type === 'error' ? 'bg-red-400 text-white' : 
              toast.type === 'success' ? 'bg-green-400 text-white' : 'bg-yellow-400 text-black'
            }`}>
              {toast.type === 'error' ? <AlertTriangle className="w-5 h-5"/> : 
               toast.type === 'success' ? <Check className="w-5 h-5"/> : <Info className="w-5 h-5"/>}
            </div>
            <div className="flex-1">
              <h4 className="font-black uppercase text-sm mb-1">{toast.title}</h4>
              <p className="font-bold text-sm leading-tight opacity-90">{toast.message}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); removeToast(toast.id); }} className="hover:bg-black/10 p-1 rounded"><X className="w-4 h-4"/></button>
          </div>
        ))}
      </div>

      {/* CONFIRMATION MODAL */}
      <ConfirmModal 
        isOpen={confirmModal.isOpen} 
        title={confirmModal.title} 
        message={confirmModal.message} 
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 bg-white border-b-4 border-black px-4 py-3 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => {
              setCurrentPage('home');
              window.scrollTo(0,0);
            }}
          >
            <div className="bg-yellow-400 p-2 border-2 border-black rounded-lg shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black tracking-tighter hidden sm:block">
              TOON<span className="text-pink-500">MART</span>
            </h1>
            {isAdmin && (
                 <span className="ml-2 bg-black text-white px-2 py-0.5 rounded text-xs font-bold border-2 border-pink-500 animate-pulse">ADMIN MODE</span>
            )}
          </div>

          <div className="flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative group">
              <input 
                type="text" 
                placeholder={isAdmin ? "Search database..." : "Search for anvils..."}
                className="w-full bg-slate-100 border-2 border-black rounded-full py-2 pl-10 pr-4 font-bold focus:outline-none focus:bg-white focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-400 group-focus-within:text-black" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button 
                variant="secondary" 
                onClick={() => {
                    if (!isLoggedIn) {
                        setCurrentPage('login');
                        window.scrollTo(0,0);
                        addToast("Sign In", "Please sign in to view your cart.", "info");
                    } else {
                        setIsCartOpen(true);
                    }
                }} 
                className="relative px-4 py-2"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden sm:inline font-black">Cart</span>
              {cartItemCount > 0 && (
                <div className="absolute -top-3 -right-2">
                  <Badge>{cartItemCount}</Badge>
                </div>
              )}
            </Button>

            {/* Menu Dropdown */}
            <div className="relative">
                <button 
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="p-2 border-2 border-black rounded-lg hover:bg-slate-100 flex items-center justify-center bg-white shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all overflow-hidden"
                >
                    {isLoggedIn && user?.photoURL ? (
                        <img src={user.photoURL} alt="User" className="w-6 h-6 rounded-full" />
                    ) : (
                        <Menu className="w-6 h-6" />
                    )}
                </button>

                {/* Dropdown Content */}
                {isUserMenuOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)}></div>
                        <div className="absolute right-0 top-full mt-2 w-64 bg-white border-4 border-black rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] z-50 p-4 animate-in fade-in zoom-in-95 duration-200">
                            {isLoggedIn ? (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 pb-4 border-b-2 border-slate-100">
                                        {user?.photoURL ? (
                                            <img src={user.photoURL} alt="Profile" className="w-10 h-10 rounded-full border-2 border-black" />
                                        ) : (
                                            <div className={`w-10 h-10 rounded-full border-2 border-black flex items-center justify-center text-white font-bold ${isAdmin ? 'bg-purple-500' : 'bg-green-500'}`}>
                                                {isAdmin ? 'A' : 'U'}
                                            </div>
                                        )}
                                        <div className="overflow-hidden">
                                            <p className="font-black text-sm truncate">{user?.displayName || user?.email || 'User'}</p>
                                            <p className="text-xs font-bold text-slate-400 uppercase">{isAdmin ? 'Admin' : 'Shopper'}</p>
                                        </div>
                                    </div>
                                    
                                    <button 
                                        onClick={() => {
                                            setIsUserMenuOpen(false);
                                            setCurrentPage('orders');
                                        }}
                                        className="w-full flex items-center gap-2 p-2 hover:bg-yellow-50 text-slate-800 font-bold rounded-lg transition-colors"
                                    >
                                        <History className="w-4 h-4" /> Order History
                                    </button>

                                    <button 
                                        onClick={() => {
                                            handleLogout();
                                            setIsUserMenuOpen(false);
                                        }}
                                        className="w-full flex items-center gap-2 p-2 hover:bg-red-50 text-red-600 font-bold rounded-lg transition-colors"
                                    >
                                        <LogOut className="w-4 h-4" /> Sign Out
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="text-center pb-2">
                                        <p className="font-black text-lg">Welcome!</p>
                                        <p className="text-sm text-slate-500 font-medium">Sign in to manage orders.</p>
                                    </div>
                                    <Button 
                                        className="w-full text-sm py-2" 
                                        onClick={() => {
                                            setCurrentPage('login');
                                            setIsUserMenuOpen(false);
                                            window.scrollTo(0,0);
                                        }}
                                    >
                                        Sign In / Join
                                    </Button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
          </div>
        </div>
      </nav>

      {/* --- PAGE CONTENT WRAPPER --- */}
      <div className="flex-1">
        
      {/* HOME PAGE */}
      {currentPage === 'home' && (
        <>
          {/* HERO SECTION */}
          <div className="bg-pink-400 border-b-4 border-black overflow-hidden relative">
            <div className="max-w-6xl mx-auto px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-8 relative z-10">
              <div className="flex-1 text-center md:text-left">
                {isAdmin ? (
                   <div className="inline-block bg-black text-white border-2 border-white px-4 py-1 rounded-full text-sm font-black mb-4 shadow-[4px_4px_0px_0px_#fff]">
                     ADMIN CONTROL PANEL ACTIVE
                   </div>
                ) : (
                    <div className="inline-block bg-white border-2 border-black px-4 py-1 rounded-full text-sm font-black mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transform -rotate-2">
                    NEW STOCK ARRIVED!
                    </div>
                )}
                <h2 className="text-5xl md:text-7xl font-black text-white drop-shadow-[4px_4px_0px_#000] mb-6 leading-tight">
                  GADGETS FOR <br/>
                  <span className="text-yellow-300">EVERY SCHEME</span>
                </h2>
                <div className="flex gap-4 justify-center md:justify-start">
                  <Button 
                    className="px-8 py-4 text-lg"
                    onClick={() => {
                        const shop = document.getElementById('shop-section');
                        shop?.scrollIntoView({behavior: 'smooth'});
                    }}
                  >
                    Shop Now
                  </Button>
                  {isAdmin && (
                    <Button 
                        variant="secondary"
                        className="px-8 py-4 text-lg bg-blue-100"
                        onClick={uploadDataToFirestore}
                        disabled={isUploading}
                    >
                        {isUploading ? 'Seeding...' : 'Seed DB'}
                    </Button>
                  )}
                </div>
              </div>
              <div className="hidden md:flex absolute right-10 top-10 w-64 h-64 bg-yellow-400 rounded-full border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] items-center justify-center z-10">
                <CartoonBox />
              </div>
            </div>
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_2px,transparent_2px)] [background-size:16px_16px]"></div>
          </div>

          {/* MAIN CONTENT */}
          <main id="shop-section" className="max-w-6xl mx-auto px-4 py-12">
            
            {/* Categories */}
            <div className="flex flex-wrap items-center gap-4 mb-10 p-4">
              {['All', 'Traps', 'Explosives', 'Transportation', 'Defense', 'Consumables'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-6 py-2 rounded-xl font-black border-2 border-black whitespace-nowrap transition-all ${
                    activeCategory === cat 
                    ? 'bg-blue-500 text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] translate-x-[-2px] translate-y-[-2px]' 
                    : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
              {filteredProducts.length > 0 ? (
                filteredProducts.map(renderProductCard)
              ) : (
                <div className="col-span-full py-20 text-center">
                  <div className="text-6xl mb-4">🏜️</div>
                  <h3 className="text-2xl font-black text-slate-400">NO ITEMS FOUND</h3>
                  {isAdmin && <p className="text-slate-500 mt-2">Use the (+) button to add some!</p>}
                </div>
              )}
            </div>
          </main>

          {/* ADMIN FAB (Floating Action Button) */}
          {isAdmin && (
            <div className="fixed bottom-8 right-8 z-40">
                <button 
                    onClick={openAddModal}
                    className="w-16 h-16 bg-pink-500 text-white border-4 border-black rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center hover:bg-pink-400 hover:scale-110 transition-all active:translate-y-1 active:shadow-none"
                >
                    <Plus className="w-10 h-10" />
                </button>
            </div>
          )}
        </>
      )}

      {/* PRODUCT DETAILS PAGE */}
      {currentPage === 'details' && selectedProduct && (
        <main className="max-w-6xl mx-auto px-4 py-12 min-h-[80vh]">
          <div className="mb-8 flex justify-between">
            <Button 
              variant="secondary" 
              onClick={() => { setCurrentPage('home'); window.scrollTo({ top: scrollPos, behavior: 'auto' }); }}
              className="h-12 w-auto px-6"
            >
              <ArrowLeft className="w-5 h-5"/> Back
            </Button>
            {isAdmin && (
                <Button onClick={() => openEditModal(selectedProduct)} className="bg-blue-200">
                    <Edit3 className="w-4 h-4 mr-2" /> Edit Product
                </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Image Section */}
            <div className={`h-96 ${selectedProduct.color} border-4 border-black rounded-3xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center relative overflow-hidden`}>
              <div className="transform scale-150">{selectedProduct.icon}</div>
              {selectedProduct.discount > 0 && (
                <div className="absolute top-6 left-6">
                   <Badge color="bg-green-500 text-white text-2xl px-4 py-2 animate-pulse">{selectedProduct.discount}% OFF!</Badge>
                </div>
              )}
            </div>

            {/* Info Section */}
            <div className="flex flex-col justify-center">
              <div className="mb-4">
                <span className="text-sm font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full border-2 border-slate-200">
                  {selectedProduct.category}
                </span>
              </div>
              <h1 className="text-5xl md:text-6xl font-black text-slate-900 mb-4 leading-tight">{selectedProduct.name}</h1>
              
              <div className="mb-8">
                {selectedProduct.discount > 0 ? (
                  <div className="flex items-baseline gap-4">
                    <span className="text-5xl font-black text-green-600">${(selectedProduct.price * (1 - selectedProduct.discount/100)).toFixed(2)}</span>
                    <span className="text-2xl text-red-400 line-through font-bold decoration-4">${selectedProduct.price}</span>
                  </div>
                ) : (
                  <span className="text-5xl font-black text-slate-900">${selectedProduct.price}</span>
                )}
              </div>

              <div className="bg-white border-2 border-black p-6 rounded-xl shadow-[4px_4px_0px_0px_#ddd] mb-8">
                <h3 className="font-black text-lg mb-2">Product Description</h3>
                <p className="text-slate-600 font-medium text-lg leading-relaxed">{selectedProduct.details || selectedProduct.description}</p>
              </div>
              
              {/* --- RATING SECTION --- */}
              <div className="flex flex-col gap-2 mb-8 p-4 bg-yellow-50 border-2 border-yellow-200 rounded-xl">
                 <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Rate this Product</span>
                 <div className="flex items-center gap-2 cursor-pointer group" title="Rate this product" onMouseLeave={() => setHoverRating(0)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className={`w-8 h-8 transition-all active:scale-90 ${
                        (hoverRating ? star <= hoverRating : star <= Math.round(selectedProduct.rating))
                          ? 'fill-yellow-400 text-yellow-400 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]' 
                          : 'text-gray-300 hover:text-yellow-200'
                      }`}
                      onMouseEnter={() => setHoverRating(star)}
                      onClick={() => handleRateProduct(star)}
                    />
                  ))}
                  <span className="ml-2 font-bold text-slate-500">({selectedProduct.rating}/5)</span>
                 </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  onClick={(e) => addToCart(selectedProduct, e)} 
                  className="flex-1 py-4 text-xl h-16"
                  disabled={selectedProduct.stock <= 0}
                >
                  {selectedProduct.stock > 0 ? <><Plus className="w-6 h-6" /> Add to Cart</> : 'Unavailable'}
                </Button>
                <div className="w-16 h-16 flex items-center justify-center border-2 border-black rounded-xl bg-slate-100">
                  {selectedProduct.stock > 0 ? <ShieldCheck className="w-8 h-8 text-green-600" /> : <X className="w-8 h-8 text-red-500" />}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* LOGIN PAGE */}
      {currentPage === 'login' && (
        <main className="max-w-6xl mx-auto px-4 py-12 min-h-[80vh] flex items-center justify-center">
          <div className="bg-white border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-md w-full relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-4 bg-yellow-400 border-b-2 border-black"></div>
            
            <div className="flex flex-col items-center text-center mb-8">
              <div className="bg-blue-400 p-4 rounded-full border-2 border-black mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <LogIn className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-black text-slate-900">
                {authMode === 'login' ? 'WELCOME BACK, DOC!' : 'JOIN THE SQUAD!'}
              </h2>
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Email</label>
                <input 
                  id="email-input"
                  type="text" 
                  name="email"
                  required 
                  placeholder="wile.e@toonmart.com" 
                  className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 transition-colors" 
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Password</label>
                <input 
                  id="password-input"
                  type="password" 
                  name="password"
                  required 
                  placeholder="••••••••" 
                  className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 transition-colors" 
                />
                {authMode === 'login' && (
                    <div className="text-right mt-1">
                        <button 
                            type="button" 
                            onClick={() => setCurrentPage('forgotPassword')}
                            className="text-sm font-bold text-slate-500 hover:text-slate-800 hover:underline"
                        >
                            Forgot Password?
                        </button>
                    </div>
                )}
              </div>
              
              <Button className="w-full py-4 text-xl" type="submit">
                {authMode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
              </Button>
            </form>

            <div className="relative flex py-4 items-center">
                <div className="flex-grow border-t-2 border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-slate-400 font-bold text-sm">OR</span>
                <div className="flex-grow border-t-2 border-slate-200"></div>
            </div>

            <Button 
                variant="secondary" 
                className="w-full py-3 flex items-center justify-center gap-2"
                onClick={handleGoogleLogin}
            >
                <Globe className="w-5 h-5" /> 
                {authMode === 'login' ? 'Sign in with Google' : 'Sign up with Google'}
            </Button>

            <div className="mt-6 text-center border-t-2 border-slate-200 pt-4">
              <p className="text-slate-500 font-medium">
                {authMode === 'login' ? "New to ToonMart? " : "Already have an account? "}
                <span 
                  className="text-blue-500 font-bold cursor-pointer hover:underline"
                  onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                >
                  {authMode === 'login' ? "Create Account" : "Sign In"}
                </span>
              </p>
              <div className="mt-4">
                <Button variant="secondary" className="w-full" onClick={() => setCurrentPage('home')}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </main>
      )}
      
      {/* FORGOT PASSWORD PAGE */}
      {currentPage === 'forgotPassword' && (
        <main className="max-w-6xl mx-auto px-4 py-12 min-h-[80vh] flex items-center justify-center">
          <div className="bg-white border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-md w-full relative overflow-hidden animate-in zoom-in-95 duration-300">
             <div className="absolute top-0 left-0 w-full h-4 bg-orange-500 border-b-2 border-black"></div>
             
             <div className="flex flex-col items-center text-center mb-8">
                <div className="bg-orange-500 p-4 rounded-full border-2 border-black mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <Lock className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-black text-slate-900">ACME RECOVERY</h2>
                <p className="text-slate-500 font-bold mt-2">Locked out of your vault? Enter your email to receive a secure unlock code.</p>
             </div>

             <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                   <label className="block font-bold text-slate-700 mb-1">Authorized Email</label>
                   <input 
                      id="forgot-email-input"
                      type="email" 
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required 
                      placeholder="wile.e@toonmart.com" 
                      className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 transition-colors" 
                   />
                </div>
                <Button className="w-full py-4 text-xl bg-orange-500 hover:bg-orange-400" type="submit">
                   SEND UNLOCK CODE
                </Button>
             </form>

             <div className="mt-6 text-center">
                <Button variant="secondary" className="w-full" onClick={() => setCurrentPage('login')}>
                   Back to Login
                </Button>
             </div>
          </div>
        </main>
      )}
      
      {/* RESET PASSWORD PAGE (SIMULATED FOR DEMO) */}
      {currentPage === 'resetPassword' && (
        <main className="max-w-6xl mx-auto px-4 py-12 min-h-[80vh] flex items-center justify-center">
          <div className="bg-white border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] max-w-md w-full relative overflow-hidden animate-in zoom-in-95 duration-300">
             <div className="absolute top-0 left-0 w-full h-4 bg-green-500 border-b-2 border-black"></div>
             
             <div className="flex flex-col items-center text-center mb-8">
                <div className="bg-green-500 p-4 rounded-full border-2 border-black mb-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <Key className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-black text-slate-900">NEW ACCESS CODE</h2>
                <p className="text-slate-500 font-bold mt-2">Enter your new combination. Make it explosive!</p>
             </div>

             <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                   <label className="block font-bold text-slate-700 mb-1">New Password</label>
                   <input 
                      type="password" 
                      name="newPassword"
                      required 
                      placeholder="••••••••" 
                      className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 transition-colors" 
                   />
                </div>
                <div>
                   <label className="block font-bold text-slate-700 mb-1">Confirm Password</label>
                   <input 
                      type="password" 
                      name="confirmPassword"
                      required 
                      placeholder="••••••••" 
                      className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50 transition-colors" 
                   />
                </div>
                <Button className="w-full py-4 text-xl bg-green-500 hover:bg-green-400" type="submit">
                   SEAL THE VAULT
                </Button>
             </form>
          </div>
        </main>
      )}

      {/* CHECKOUT PAGE */}
      {currentPage === 'checkout' && (
        <main id="main-content" className="max-w-6xl mx-auto px-4 py-12 min-h-[80vh]">
          {orderPlaced ? (
            <div className="flex flex-col items-center justify-center text-center h-[60vh] animate-in zoom-in duration-300">
              <div className="w-32 h-32 bg-green-500 rounded-full flex items-center justify-center border-4 border-black mb-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <CheckCircle className="w-16 h-16 text-white" />
              </div>
              <h1 className="text-6xl font-black text-slate-800 mb-4">ORDER PLACED!</h1>
              <p className="text-2xl font-bold text-slate-500 max-w-md">
                Your package is being dropped from a high altitude as we speak.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4 mb-8">
                <Button 
                  variant="secondary" 
                  onClick={() => setCurrentPage('home')}
                  className="h-12 w-auto px-6"
                >
                  <ArrowLeft className="w-5 h-5"/> Cancel
                </Button>
                <h2 className="text-4xl font-black text-slate-800">CHECKOUT COUNTER</h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Form */}
                <div className="bg-white border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <h3 className="text-2xl font-black mb-6 flex items-center gap-2">
                    <Truck className="w-8 h-8" /> SHIPPING INFO
                  </h3>
                  <form onSubmit={handlePlaceOrder} className="space-y-4">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                        <input type="text" required placeholder="Wile E. Coyote" className="w-full pl-10 pr-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50" />
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Cave / Address</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
                        <input type="text" required placeholder="123 Desert Highway" className="w-full pl-10 pr-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">City</label>
                        <input type="text" required placeholder="Monument Valley" className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50" />
                      </div>
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Zip</label>
                        <input type="text" required placeholder="85001" className="w-full px-4 py-3 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50" />
                      </div>
                    </div>

                    <div className="pt-4">
                      <label className="block font-bold text-slate-700 mb-2">Payment Method</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="border-2 border-black rounded-xl p-4 bg-slate-50 cursor-pointer hover:bg-yellow-100 flex flex-col items-center text-center">
                          <div className="w-full h-8 bg-black rounded-md mb-2"></div>
                          <span className="font-bold text-sm">Toon Credit</span>
                        </div>
                        <div className="border-2 border-black rounded-xl p-4 bg-slate-50 cursor-pointer hover:bg-yellow-100 flex flex-col items-center text-center">
                          <div className="text-2xl mb-1">💰</div>
                          <span className="font-bold text-sm">Gold Bullion</span>
                        </div>
                      </div>
                    </div>

                    <Button className="w-full py-4 text-xl mt-6" type="submit">
                      PLACE ORDER
                    </Button>
                  </form>
                </div>

                {/* Summary */}
                <div className="bg-yellow-400 border-4 border-black rounded-3xl p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] h-fit">
                  <h3 className="text-2xl font-black mb-6 flex items-center gap-2">
                    <ShoppingBag className="w-8 h-8" /> ORDER SUMMARY
                  </h3>
                  
                  <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
                    {cart.map(item => (
                      <div key={item.id} className="flex justify-between items-center bg-white border-2 border-black p-3 rounded-xl">
                        <div>
                          <p className="font-black">{item.name}</p>
                          <p className="text-sm font-bold text-slate-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-black">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t-4 border-black pt-4 space-y-2">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>Shipping (Drop)</span>
                      <span>$500.00</span>
                    </div>
                    <div className="flex justify-between font-black text-2xl pt-2">
                      <span>TOTAL</span>
                      <span>${(cartTotal + 500).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      )}
      
      </div>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-white border-t-4 border-black mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-3xl font-black text-yellow-400 mb-4 tracking-tighter">
                TOON<span className="text-pink-500">MART</span>
              </h3>
              <p className="text-slate-400 font-bold max-w-sm">
                The #1 supplier of anvils, bird seed, and rocket-powered roller skates since 1949. 
                We deliver anywhere, anytime (usually via drop).
              </p>
            </div>
            <div>
              <h4 className="font-black text-lg mb-4 text-white uppercase tracking-wider">Department</h4>
              <ul className="space-y-2 font-bold text-slate-400">
                <li className="hover:text-yellow-400 cursor-pointer">Traps & Physics</li>
                <li className="hover:text-yellow-400 cursor-pointer">Explosives</li>
                <li className="hover:text-yellow-400 cursor-pointer">Bird Catching</li>
                <li className="hover:text-yellow-400 cursor-pointer">Tunnel Paint</li>
              </ul>
            </div>
            <div>
              <h4 className="font-black text-lg mb-4 text-white uppercase tracking-wider">Account</h4>
              <ul className="space-y-2 font-bold text-slate-400">
                {!isLoggedIn && <li className="hover:text-yellow-400 cursor-pointer" onClick={() => { setCurrentPage('login'); window.scrollTo(0,0); }}>Sign In</li>}
                {isLoggedIn && <li className="hover:text-red-500 cursor-pointer" onClick={handleLogout}>Log Out</li>}
                <li className="hover:text-yellow-400 cursor-pointer" onClick={() => {
                    if (!isLoggedIn) {
                        setCurrentPage('login');
                        window.scrollTo(0,0);
                    } else {
                        setIsCartOpen(true);
                    }
                }}>View Cart</li>
                <li className="hover:text-yellow-400 cursor-pointer" onClick={() => {
                     if (isLoggedIn) setCurrentPage('orders');
                }}>Order History</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t-2 border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="font-bold text-slate-500">© 2024 ToonMart Inc. All rights reserved.</p>
            <div className="flex gap-4">
               <div className="w-10 h-10 bg-slate-800 rounded-lg border-2 border-black flex items-center justify-center hover:bg-white hover:text-black cursor-pointer transition-colors font-bold">X</div>
               <div className="w-10 h-10 bg-slate-800 rounded-lg border-2 border-black flex items-center justify-center hover:bg-blue-500 hover:text-white cursor-pointer transition-colors font-bold">f</div>
               <div className="w-10 h-10 bg-slate-800 rounded-lg border-2 border-black flex items-center justify-center hover:bg-pink-500 hover:text-white cursor-pointer transition-colors font-bold">In</div>
            </div>
          </div>
        </div>
      </footer>

      {/* ADMIN PRODUCT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeProductModal}></div>
            <div className="bg-white border-4 border-black rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative shadow-2xl animate-in zoom-in duration-200">
                <div className="sticky top-0 bg-yellow-400 border-b-4 border-black p-4 flex justify-between items-center z-10">
                    <h2 className="text-2xl font-black flex items-center gap-2">
                        {editingProduct ? <><Edit3/> EDIT GADGET</> : <><Plus/> NEW GADGET</>}
                    </h2>
                    <button onClick={closeProductModal} className="bg-white p-2 rounded-lg border-2 border-black hover:bg-red-500 hover:text-white"><X/></button>
                </div>
                
                <form onSubmit={handleProductSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <InputField label="Product Name" name="name" value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})} required />
                        <div className="mb-4">
                            <label className="block font-bold text-slate-700 mb-1 text-sm uppercase tracking-wider">Category</label>
                            <select 
                                value={productForm.category} 
                                onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                                className="w-full px-3 py-2 border-2 border-black rounded-xl font-bold focus:outline-none focus:bg-slate-50"
                            >
                                {['Traps', 'Explosives', 'Transportation', 'Defense', 'Gadgets', 'Consumables'].map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <InputField label="Price ($)" name="price" type="number" value={productForm.price} onChange={(e) => setProductForm({...productForm, price: e.target.value})} required />
                        <div className="flex flex-col gap-2">
                            <InputField label="Stock Qty" name="stock" type="number" value={productForm.stock} onChange={(e) => setProductForm({...productForm, stock: e.target.value})} required />
                            <InputField label="Discount (%)" name="discount" type="number" value={productForm.discount} onChange={(e) => setProductForm({...productForm, discount: e.target.value})} />
                        </div>
                    </div>

                    <InputField label="Short Description (Card)" name="description" textarea value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})} required />
                    <InputField label="Full Details (Page)" name="details" textarea value={productForm.details} onChange={(e) => setProductForm({...productForm, details: e.target.value})} />

                    {/* Visual Editor */}
                    <div className="border-t-2 border-dashed border-black pt-6">
                        <h3 className="font-black text-lg mb-4 flex items-center gap-2"><Palette className="w-5 h-5"/> VISUALS</h3>
                        
                        <div className="mb-6">
                            <label className="block font-bold text-slate-700 mb-2 text-sm uppercase tracking-wider">Select Icon</label>
                            <div className="grid grid-cols-6 gap-2 h-40 overflow-y-auto p-2 border-2 border-black rounded-xl bg-slate-50">
                                {Object.keys(PRODUCT_ICONS).map(key => (
                                    <div 
                                        key={key} 
                                        onClick={() => setProductForm({...productForm, iconKey: key})}
                                        className={`cursor-pointer rounded-lg p-2 border-2 flex items-center justify-center h-16 transition-all ${productForm.iconKey === key ? 'bg-yellow-300 border-black shadow-[2px_2px_0px_0px_#000]' : 'border-transparent hover:bg-white hover:border-gray-300'}`}
                                    >
                                        <div className="scale-50 pointer-events-none">{PRODUCT_ICONS[key]}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mb-6">
                             <label className="block font-bold text-slate-700 mb-2 text-sm uppercase tracking-wider">Card Color</label>
                             <div className="flex flex-wrap gap-2">
                                {COLOR_OPTIONS.map(color => (
                                    <div 
                                        key={color} 
                                        onClick={() => setProductForm({...productForm, color})}
                                        className={`w-10 h-10 rounded-full cursor-pointer border-2 ${color} ${productForm.color === color ? 'border-black ring-2 ring-offset-2 ring-black' : 'border-transparent hover:scale-110'}`}
                                    ></div>
                                ))}
                             </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                        <input 
                            type="checkbox" 
                            id="inStock" 
                            checked={productForm.inStock} 
                            onChange={(e) => setProductForm({...productForm, inStock: e.target.checked})}
                            className="w-5 h-5"
                        />
                        <label htmlFor="inStock" className="font-bold cursor-pointer select-none">Item is In Stock (Override)</label>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button className="flex-1 py-4 text-xl" type="submit">
                            <Save className="w-5 h-5"/> {editingProduct ? 'UPDATE GADGET' : 'CREATE GADGET'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* CART SIDEBAR */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end isolate">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full border-l-4 border-black flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
            <div className="p-6 border-b-4 border-black bg-yellow-400 flex justify-between items-center">
              <h2 className="text-2xl font-black flex items-center gap-2"><ShoppingCart className="w-6 h-6" /> YOUR STASH</h2>
              <button onClick={() => setIsCartOpen(false)} className="bg-white border-2 border-black rounded-lg p-1 hover:bg-red-500 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <Package className="w-20 h-20 mb-4 opacity-20" />
                  <p className="font-bold text-xl">Your cart is empty!</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-4 bg-slate-50 p-4 border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_#ddd]">
                    <div className="flex-1">
                      <h4 className="font-black text-lg">{item.name}</h4>
                      <p className="font-bold text-slate-500">${item.price}</p>
                    </div>
                    <div className="flex flex-col items-end justify-between gap-2">
                      <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                      <div className="flex items-center gap-2 bg-white border-2 border-black rounded-lg px-1">
                        <button className="p-1 hover:text-pink-500" onClick={() => updateQuantity(item.id, item.quantity, -1)}><Minus className="w-4 h-4" /></button>
                        <span className="font-black w-4 text-center">{item.quantity}</span>
                        <button className="p-1 hover:text-green-500" onClick={() => updateQuantity(item.id, item.quantity, 1)}><Plus className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-6 border-t-4 border-black bg-slate-50">
              <div className="flex justify-between items-center mb-6 text-xl font-black">
                <span>TOTAL</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <Button 
                className="w-full py-4 text-xl" 
                disabled={cart.length === 0}
                onClick={startCheckout}
              >
                CHECKOUT NOW
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}