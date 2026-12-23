import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import { useCart } from "../context/CartContext";
import { getProductById } from "../services/api";

function ProductDetails() {
  const { id } = useParams();
  const { addItem, mutatingId } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [toast, setToast] = useState("");
  const [added, setAdded] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    setQuantity(1);
    setAdded(false);

    if (!/^\d+$/.test(String(id)) || Number(id) <= 0) {
      setProduct(null);
      setError("Invalid product ID. Please select a valid product.");
      setLoading(false);
      return;
    }

    try {
      const data = await getProductById(id);
      setProduct(data);
    } catch (err) {
      setProduct(null);
      if (err.status === 404) {
        setNotFound(true);
      }
      setError(err.message || "Unable to load product details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  function handleDecrease() {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  }

  function handleIncrease() {
    setQuantity((prev) => {
      if (product && typeof product.stock === "number" && product.stock > 0) {
        return Math.min(prev + 1, product.stock);
      }
      return prev + 1;
    });
  }

  async function handleAddToCart() {
    if (!product || mutatingId === product.id) return;
    try {
      await addItem(product.id, quantity);
      setAdded(true);
      setToast(
        `${quantity} × ${product.title} added to cart.`
      );
      setTimeout(() => setAdded(false), 1500);
      setTimeout(() => setToast(""), 2600);
    } catch (err) {
      setToast(err.message || "Could not add product to cart.");
      setTimeout(() => setToast(""), 3000);
    }
  }

  if (loading) {
    return (
      <main className="container page">
        <Loading message="Loading product details..." />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container page">
        <div className="empty-state">
          <h2>{notFound ? "Product not found" : "Unable to load product"}</h2>
          <p>{error || "The requested product could not be found."}</p>
          <div className="details-error-actions">
            {!notFound && /^\d+$/.test(String(id)) && Number(id) > 0 && (
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={loadProduct}
              >
                Try Again
              </button>
            )}
            <Link to="/" className="btn btn-primary">
              Back to Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const price = Number(product.price) || 0;
  const discount = Number(product.discountPercentage) || 0;
  const discountedPrice = discount > 0 ? price * (1 - discount / 100) : price;
  const rating = Number(product.rating) || 0;
  const stock = typeof product.stock === "number" ? product.stock : null;
  const inStock = stock === null ? true : stock > 0;
  const busy = mutatingId === product.id;
  const imageSrc =
    (product.images && product.images[0]) || product.thumbnail || "";

  return (
    <main className="container page">
      <div className="details-breadcrumb">
        <Link to="/" className="link-button">
          &larr; Back to Shopping
        </Link>
      </div>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <section className="details-card" aria-label="Product details">
        <div className="details-image-panel">
          <img
            src={imageSrc}
            alt={product.title}
            className="details-image"
          />
          {discount > 0 && (
            <span className="discount-badge details-discount-badge">
              -{Math.round(discount)}%
            </span>
          )}
        </div>

        <div className="details-info-panel">
          <div className="details-meta-top">
            <span className="details-category">
              {product.category || "General"}
            </span>
            <span className="product-rating" aria-label={`Rated ${rating} out of 5`}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              {rating.toFixed(1)}
            </span>
          </div>

          <h1 className="details-title">{product.title}</h1>

          {product.brand && (
            <p className="details-brand">
              Brand: <strong>{product.brand}</strong>
            </p>
          )}

          <div className="details-price-row">
            <span className="details-price">${discountedPrice.toFixed(2)}</span>
            {discount > 0 && (
              <>
                <span className="details-original-price">
                  ${price.toFixed(2)}
                </span>
                <span className="cart-discount-pill">
                  Save {discount.toFixed(1)}%
                </span>
              </>
            )}
          </div>

          <p className={`details-stock ${inStock ? "in-stock" : "out-of-stock"}`}>
            {stock === null
              ? "In Stock"
              : inStock
              ? `In Stock (${stock} available)`
              : "Out of Stock"}
          </p>

          <p className="details-description">{product.description}</p>

          <div className="details-actions-row">
            <div className="qty-controls" aria-label="Quantity selector">
              <button
                type="button"
                className="qty-btn"
                onClick={handleDecrease}
                disabled={busy || quantity <= 1}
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
                onClick={handleIncrease}
                disabled={busy || (stock !== null && quantity >= stock)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className={`btn details-add-btn ${
                added ? "btn-success" : "btn-primary"
              }`}
              onClick={handleAddToCart}
              disabled={busy || !inStock}
            >
              {!inStock
                ? "Out of Stock"
                : busy
                ? "Adding..."
                : added
                ? "Added to Cart"
                : "Add to Cart"}
            </button>
          </div>

          <div className="details-footer-links">
            <Link to="/" className="btn btn-outline-primary">
              Back to Shopping
            </Link>
            <Link to="/cart" className="btn btn-ghost">
              View Cart
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ProductDetails;
