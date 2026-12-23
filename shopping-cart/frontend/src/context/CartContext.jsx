import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  addToCart as apiAddToCart,
  clearCart as apiClearCart,
  getCart as apiGetCart,
  removeCartItem as apiRemoveCartItem,
  updateCartItem as apiUpdateCartItem,
} from "../services/api";

const EMPTY_SUMMARY = {
  totalItems: 0,
  totalQuantity: 0,
  totalPrice: 0,
  totalDiscount: 0,
  finalAmount: 0,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mutatingId, setMutatingId] = useState(null);
  const [clearing, setClearing] = useState(false);

  const syncFromResponse = useCallback((data) => {
    if (data && Array.isArray(data.items)) {
      setItems(data.items);
    }
    if (data && data.summary) {
      setSummary(data.summary);
    }
  }, []);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiGetCart();
      syncFromResponse(data);
    } catch (err) {
      setError(err.message || "Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }, [syncFromResponse]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = useCallback(
    async (productId, quantity = 1) => {
      setError("");
      setMutatingId(productId);
      try {
        const data = await apiAddToCart(productId, quantity);
        syncFromResponse(data);
        return data;
      } catch (err) {
        const message = err.message || "Could not add item to cart.";
        setError(message);
        throw err;
      } finally {
        setMutatingId(null);
      }
    },
    [syncFromResponse]
  );

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      setError("");
      setMutatingId(productId);
      try {
        const data = await apiUpdateCartItem(productId, quantity);
        syncFromResponse(data);
        return data;
      } catch (err) {
        const message = err.message || "Could not update quantity.";
        setError(message);
        throw err;
      } finally {
        setMutatingId(null);
      }
    },
    [syncFromResponse]
  );

  const removeItem = useCallback(
    async (productId) => {
      setError("");
      setMutatingId(productId);
      try {
        const data = await apiRemoveCartItem(productId);
        syncFromResponse(data);
        return data;
      } catch (err) {
        const message = err.message || "Could not remove item.";
        setError(message);
        throw err;
      } finally {
        setMutatingId(null);
      }
    },
    [syncFromResponse]
  );

  const clearAll = useCallback(async () => {
    setError("");
    setClearing(true);
    try {
      const data = await apiClearCart();
      syncFromResponse(data);
      return data;
    } catch (err) {
      const message = err.message || "Could not clear cart.";
      setError(message);
      throw err;
    } finally {
      setClearing(false);
    }
  }, [syncFromResponse]);

  const value = {
    items,
    summary,
    cartCount: summary.totalQuantity || 0,
    loading,
    error,
    mutatingId,
    clearing,
    fetchCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart: clearAll,
    clearError: () => setError(""),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
