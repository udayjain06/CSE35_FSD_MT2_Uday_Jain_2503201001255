import { useState } from "react";
import CartItem from "../components/CartItem";
import CartSummary from "../components/CartSummary";
import EmptyCart from "../components/EmptyCart";
import Loading from "../components/Loading";
import { useCart } from "../context/CartContext";

function Cart() {
  const {
    items,
    summary,
    loading,
    error,
    mutatingId,
    clearing,
    fetchCart,
    updateQuantity,
    removeItem,
    clearCart,
    clearError,
  } = useCart();

  const [notice, setNotice] = useState("");

  function showNotice(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 2400);
  }

  async function handleUpdateQuantity(productId, nextQuantity) {
    if (nextQuantity < 1) return;
    try {
      await updateQuantity(productId, nextQuantity);
    } catch {
      // Error is displayed via CartContext error banner.
    }
  }

  async function handleRemove(productId) {
    try {
      await removeItem(productId);
      showNotice("Item removed from cart.");
    } catch {
      // Error is displayed via CartContext error banner.
    }
  }

  async function handleClearCart() {
    try {
      await clearCart();
      showNotice("Your cart has been cleared.");
    } catch {
      // Error is displayed via CartContext error banner.
    }
  }

  return (
    <main className="container page">
      <div className="cart-header">
        <h1 className="page-title">Shopping Cart</h1>
        <p className="page-subtitle">
          {summary.totalQuantity === 0
            ? "Manage the items you want to purchase."
            : `${summary.totalQuantity} ${
                summary.totalQuantity === 1 ? "item" : "items"
              } in your cart`}
        </p>
      </div>

      {notice && (
        <div className="toast" role="status" aria-live="polite">
          {notice}
        </div>
      )}

      {error && (
        <div className="error-banner" role="alert">
          <p>{error}</p>
          <div className="error-actions">
            <button type="button" className="btn btn-primary" onClick={fetchCart}>
              Retry
            </button>
            <button type="button" className="link-button" onClick={clearError}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      {loading && <Loading message="Loading your cart..." />}

      {!loading && items.length === 0 && <EmptyCart />}

      {!loading && items.length > 0 && (
        <div className="cart-layout">
          <section className="cart-list" aria-label="Cart items">
            {items.map((item) => (
              <CartItem
                key={item.productId}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemove}
                disabled={clearing || mutatingId === item.productId}
              />
            ))}
          </section>

          <CartSummary
            summary={summary}
            onClearCart={handleClearCart}
            clearing={clearing}
            disabled={mutatingId !== null}
          />
        </div>
      )}
    </main>
  );
}

export default Cart;
