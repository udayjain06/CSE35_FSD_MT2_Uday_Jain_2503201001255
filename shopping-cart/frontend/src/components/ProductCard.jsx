import { useState } from "react";
import { Link } from "react-router-dom";

function ProductCard({ product, onAddToCart, busy }) {
  const [added, setAdded] = useState(false);

  const price = Number(product.price) || 0;
  const discount = Number(product.discountPercentage) || 0;
  const discountedPrice =
    discount > 0 ? price * (1 - discount / 100) : price;
  const rating = Number(product.rating) || 0;
  const detailsPath = `/products/${product.id}`;

  async function handleAdd() {
    if (busy) return;
    const ok = await onAddToCart(product.id);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1200);
    }
  }

  return (
    <article className="product-card">
      <Link
        to={detailsPath}
        className="product-image-wrap product-link-wrap"
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail || (product.images && product.images[0]) || ""}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="discount-badge">-{Math.round(discount)}%</span>
        )}
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-brand">
            {product.brand || product.category || "ShopEase"}
          </span>
          <span className="product-rating" aria-label={`Rated ${rating} out of 5`}>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            {rating.toFixed(1)}
          </span>
        </div>

        <h3 className="product-title" title={product.title}>
          <Link to={detailsPath} className="product-title-link">
            {product.title}
          </Link>
        </h3>

        <div className="product-price-row">
          <span className="product-price">${discountedPrice.toFixed(2)}</span>
          {discount > 0 && (
            <span className="product-original-price">${price.toFixed(2)}</span>
          )}
        </div>

        <div className="product-card-actions">
          <Link to={detailsPath} className="btn btn-outline-primary btn-block">
            View Details
          </Link>
          <button
            type="button"
            className={`btn btn-block ${added ? "btn-success" : "btn-primary"}`}
            onClick={handleAdd}
            disabled={busy}
          >
            {busy ? "Adding..." : added ? "Added to Cart" : "Add to Cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
