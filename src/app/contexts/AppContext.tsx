import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

/* =======================
   TYPES
======================= */

export interface User {
  id: string;
  email: string;
  name: string;
  shopName: string;
  phone: string;
  address: string;
  gstNumber?: string;
  shopLogo?: string;
  taxRate: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  type: "unit" | "weight";
  unit?: "kg" | "g" | "ltr" | "ml";
  quantity?: number;
  stock: number;
  barcode?: string;
  gstRate: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  weight?: number;
  unit?: string;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
}

export interface Sale {
  id: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  tax?: number;
  total: number;
  paymentMethod: string;
  gstEnabled: boolean;
  customerName?: string;
  customerMobile?: string;
}

interface AppContextType {
  user: User | null;
  loading: boolean;
  products: Product[];
  sales: Sale[];
  customers: Customer[];

  login: (email: string, password: string) => Promise<boolean>;
  signup: (data: any) => Promise<boolean>;
  logout: () => void;

  addProduct: (product: Omit<Product, "id">) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  addSale: (sale: Omit<Sale, "id" | "createdAt">) => void;
  addCustomer: (customer: Omit<Customer, "id">) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
};

/* =======================
   HELPERS
======================= */

const STORAGE = {
  USER: "jr_user",
  PRODUCTS: "jr_products",
  SALES: "jr_sales",
  CUSTOMERS: "jr_customers",
};

const hashPassword = (p: string) => btoa(p);

/* =======================
   PROVIDER
======================= */

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  /* ---------- INIT ---------- */
  useEffect(() => {
    const u = localStorage.getItem(STORAGE.USER);
    if (u) setUser(JSON.parse(u));

    setProducts(JSON.parse(localStorage.getItem(STORAGE.PRODUCTS) || "[]"));
    setSales(JSON.parse(localStorage.getItem(STORAGE.SALES) || "[]"));
    setCustomers(JSON.parse(localStorage.getItem(STORAGE.CUSTOMERS) || "[]"));

    setLoading(false);
  }, []);

  /* ---------- AUTH ---------- */
  const login = async (email: string, password: string) => {
    const stored = localStorage.getItem("jr_users");
    if (!stored) return false;

    const users = JSON.parse(stored);
    const found = users.find(
      (u: any) => u.email === email && u.password === hashPassword(password)
    );

    if (!found) return false;

    delete found.password;
    setUser(found);
    localStorage.setItem(STORAGE.USER, JSON.stringify(found));
    return true;
  };

  const signup = async (data: any) => {
    const users = JSON.parse(localStorage.getItem("jr_users") || "[]");

    const newUser = {
      ...data,
      id: `user-${Date.now()}`,
      password: hashPassword(data.password),
      taxRate: 5,
    };

    users.push(newUser);
    localStorage.setItem("jr_users", JSON.stringify(users));
    return login(data.email, data.password);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE.USER);
  };

  /* ---------- PRODUCTS ---------- */
  const addProduct = async (product: Omit<Product, "id">) => {
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
    };
    const updated = [...products, newProduct];
    setProducts(updated);
    localStorage.setItem(STORAGE.PRODUCTS, JSON.stringify(updated));
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const updated = products.map((p) =>
      p.id === id ? { ...p, ...updates } : p
    );
    setProducts(updated);
    localStorage.setItem(STORAGE.PRODUCTS, JSON.stringify(updated));
  };

  const deleteProduct = async (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    localStorage.setItem(STORAGE.PRODUCTS, JSON.stringify(updated));
  };

  /* ---------- SALES (PAY BUTTON FIX) ---------- */
  const addSale = (sale: Omit<Sale, "id" | "createdAt">) => {
    const newSale: Sale = {
      ...sale,
      id: `sale-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const updatedSales = [...sales, newSale];
    setSales(updatedSales);
    localStorage.setItem(STORAGE.SALES, JSON.stringify(updatedSales));

    // reduce stock
    const updatedProducts = products.map((p) => {
      const item = sale.items.find((i) => i.productId === p.id);
      if (!item) return p;
      return { ...p, stock: p.stock - item.quantity };
    });

    setProducts(updatedProducts);
    localStorage.setItem(STORAGE.PRODUCTS, JSON.stringify(updatedProducts));
  };

  /* ---------- CUSTOMERS ---------- */
  const addCustomer = (customer: Omit<Customer, "id">) => {
    const existing = customers.find((c) => c.mobile === customer.mobile);
    if (existing) return;

    const newCustomer = {
      ...customer,
      id: `cust-${Date.now()}`,
    };

    const updated = [...customers, newCustomer];
    setCustomers(updated);
    localStorage.setItem(STORAGE.CUSTOMERS, JSON.stringify(updated));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        products,
        sales,
        customers,
        login,
        signup,
        logout,
        addProduct,
        updateProduct,
        deleteProduct,
        addSale, // 🔥 THIS FIXES PAY BUTTON
        addCustomer,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
