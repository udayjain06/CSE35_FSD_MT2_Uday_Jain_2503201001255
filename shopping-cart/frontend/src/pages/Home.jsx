import { useCallback, useEffect, useState } from "react";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";
import { useCart } from "../context/CartContext";
import { getProducts, searchProducts } from "../services/api";

function Home() {
  const { addItem, mutatingId } = useCart();

  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const loadAllProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    setActiveQuery("");
    try {
      const data = await getProducts();
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setProducts([]);
      setError(err.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllProducts();
  }, [loadAllProducts]);

  async function handleSearch(rawQuery) {
    const query = rawQuery.trim();
    if (!query) {
      loadAllProducts();
      return;
    }

    setLoading(true);
    setError("");
    setActiveQuery(query);
    try {
      const data = await searchProducts(query);
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setProducts([]);
      setError(err.message || "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleClearSearch() {
    setSearchInput("");
    loadAllProducts();
  }

  async function handleAddToCart(productId) {
    try {
      const data = await addItem(productId, 1);
      const title =
        data && data.item && data.item.product
          ? data.item.product.title
          : "Item";
      setToast(`${title} added to cart.`);
      setTimeout(() => setToast(""), 2400);
      return true;
    } catch (err) {
      setToast(err.message || "Could not add item to cart.");
      setTimeout(() => setToast(""), 3000);
      return false;
    }
  }

  return (
    <main className="container page">
      <section className="hero">
        <div>
          <h1 className="page-title">Discover Quality Products</h1>
          <p className="page-subtitle">
            Browse curated essentials, search effortlessly, and manage your cart in real time.
          </p>
        </div>
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={handleSearch}
          onClear={handleClearSearch}
          loading={loading}
        />
      </section>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {!loading && !error && activeQuery && (
        <div className="search-status">
          <span>
            Showing <strong>{products.length}</strong>{" "}
            {products.length === 1 ? "result" : "results"} for &ldquo;
            {activeQuery}&rdquo;
          </span>
          <button
            type="button"
            className="link-button"
            onClick={handleClearSearch}
          >
            Reset search
          </button>
        </div>
      )}

      {loading && <Loading message="Loading products..." />}

      {!loading && error && (
        <div className="error-banner" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => (activeQuery ? handleSearch(activeQuery) : loadAllProducts())}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="empty-state">
          <h2>No products found</h2>
          <p>
            {activeQuery
              ? `We couldn't find any products matching "${activeQuery}". Try a different keyword.`
              : "No products are available right now."}
          </p>
          {activeQuery && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleClearSearch}
            >
              Show All Products
            </button>
          )}
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <section className="product-grid" aria-label="Product listing">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
              busy={mutatingId === product.id}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default Home;
