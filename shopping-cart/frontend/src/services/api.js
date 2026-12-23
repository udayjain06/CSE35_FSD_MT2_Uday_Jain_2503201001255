const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      "Cannot connect to the ShopEase server. Make sure the Express backend is running on " +
        API_BASE_URL
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && data.error) || `Request failed with status ${response.status}.`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function getProducts() {
  return request("/products");
}

export async function getProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

export async function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

export async function getCart() {
  return request("/cart");
}

export async function addToCart(productId, quantity = 1) {
  return request("/cart", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export async function updateCartItem(id, quantity) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(id) {
  return request(`/cart/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function clearCart() {
  return request("/cart/", {
    method: "DELETE",
  });
}

export async function getCartSummary() {
  return request("/cart/summary");
}
