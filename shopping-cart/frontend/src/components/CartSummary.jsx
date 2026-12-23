import { Link } from "react-router-dom";

function CartSummary({ summary, onClearCart, clearing, disabled }) {
  const {
    totalItems = 0,
    totalQuantity = 0,
    totalPrice = 0,
    totalDiscount = 0,
    finalAmount = 0,
  } = summary || {};

  return (
    <aside className="cart-summary">
      <h2 className="summary-title">Order Summary</h2>

      <div className="summary-rows">
        <div className="summary-row">
          <span>Unique Items</span>
          <span>{totalItems}</span>
        </div>
        <div className="summary-row">
          <span>Total Quantity</span>
          <span>{totalQuantity}</span>
        </div>
        <div className="summary-row">
          <span>Subtotal</span>
          <span>${Number(totalPrice).toFixed(2)}</span>
        </div>
        <div className="summary-row discount-row">
          <span>Discount</span>
          <span>&minus;${Number(totalDiscount).toFixed(2)}</span>
        </div>
      </div>

      <div className="summary-divider" />

      <div className="summary-total">
        <span>Final Total</span>
        <span>${Number(finalAmount).toFixed(2)}</span>
      </div>

      <div className="summary-actions">
        <Link to="/" className="btn btn-primary btn-block">
          Continue Shopping
        </Link>
        <button
          type="button"
          className="btn btn-outline-danger btn-block"
          onClick={onClearCart}
          disabled={disabled || clearing || totalItems === 0}
        >
          {clearing ? "Clearing..." : "Clear Cart"}
        </button>
      </div>

      <p className="summary-note">
        Cart items are stored in server memory and reset when the backend restarts.
      </p>
    </aside>
  );
}

export default CartSummary;
