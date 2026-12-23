function SearchBar({ value, onChange, onSubmit, onClear, loading }) {
  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(value);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <div className="search-input-wrap">
        <svg
          className="search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder="Search products (e.g., phone, laptop, perfume)..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search products"
        />
        {value && (
          <button
            type="button"
            className="search-clear"
            onClick={onClear}
            aria-label="Clear search"
          >
            &times;
          </button>
        )}
      </div>
      <button type="submit" className="btn btn-primary search-btn" disabled={loading}>
        Search
      </button>
    </form>
  );
}

export default SearchBar;
