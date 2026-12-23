function CartItem({ item, onUpdateQuantity, onRemove, disabled }) {
  const { product, quantity, subtotal, discountAmount, finalPrice } = item;
  const price = Number(product.price) || 0;
  const discount = Number(product.discountPercentage) || 0;

  return (
    <article className="cart-item">
      <div className="cart-item-image-wrap">
        <img
          src={product.thumbnail || (product.images && product.images[0]) || ""}
          alt={product.title}
          className="cart-item-image"
        />
      </div>

      <div className="cart-item-info">
        <div className="cart-item-top">
          <div>
            <p className="cart-item-brand">
              {product.brand || product.category || "ShopEase"}
            </p>
            <h3 className="cart-item-title">{product.title}</h3>
          </div>
          <button
            type="button"
            className="btn-remove"
            onClick={() => onRemove(product.id)}
            disabled={disabled}
            aria-label={`Remove ${product.title} from cart`}
          >
            Remove
          </button>
        </div>

        <div className="cart-item-price-info">
          <span className="cart-unit-price">${price.toFixed(2)} each</span>
          {discount > 0 && (
            <span className="cart-discount-pill">{discount.toFixed(1)}% off</span>
          )}
        </div>

        <div className="cart-item-bottom">
          <div className="qty-controls" aria-label="Quantity controls">
            <button
              type="button"
              className="qty-btn"
              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
              disabled={disabled || quantity <= 1}
              aria-label="Decrease quantity"
            >
              &minus;
            </button>
            <span className="qty-value" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              className="qty-btn"
              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
              disabled={disabled}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <div className="cart-item-totals">
            <span className="cart-item-subtotal">${finalPrice.toFixed(2)}</span>
            {discountAmount > 0 && (
              <span className="cart-item-original">
                ${subtotal.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default CartItem;
