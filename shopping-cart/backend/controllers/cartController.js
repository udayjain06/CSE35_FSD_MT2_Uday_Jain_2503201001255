const cartStore = require("../data/cartStore");
const { getProductById } = require("../services/productService");

function parsePositiveInteger(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const num = Number(value.trim());
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  return null;
}

async function addToCart(req, res, next) {
  try {
    const { productId, quantity } = req.body || {};

    const parsedProductId = parsePositiveInteger(productId);
    if (!parsedProductId) {
      return res.status(400).json({
        error: "Invalid productId. Must be a positive integer.",
      });
    }

    const parsedQuantity =
      quantity === undefined ? 1 : parsePositiveInteger(quantity);
    if (!parsedQuantity) {
      return res.status(400).json({
        error: "Invalid quantity. Must be a positive integer greater than 0.",
      });
    }

    const product = await getProductById(parsedProductId);
    const item = cartStore.addItem(product, parsedQuantity);

    res.status(201).json({
      message: "Product added to cart.",
      item,
      items: cartStore.getItems(),
      summary: cartStore.getSummary(),
    });
  } catch (error) {
    next(error);
  }
}

function getCart(req, res) {
  res.json({
    items: cartStore.getItems(),
    summary: cartStore.getSummary(),
  });
}

function updateCartItem(req, res) {
  const productId = parsePositiveInteger(req.params.id);
  if (!productId) {
    return res.status(400).json({
      error: "Invalid cart item ID. Must be a positive integer product ID.",
    });
  }

  const { quantity } = req.body || {};
  const parsedQuantity = parsePositiveInteger(quantity);
  if (!parsedQuantity) {
    return res.status(400).json({
      error:
        "Invalid quantity. Must be a positive integer greater than 0. Use DELETE /cart/:id to remove an item.",
    });
  }

  const updated = cartStore.updateItemQuantity(productId, parsedQuantity);
  if (!updated) {
    return res.status(404).json({
      error: `Cart item with product ID ${productId} not found.`,
    });
  }

  res.json({
    message: "Cart item quantity updated.",
    item: updated,
    items: cartStore.getItems(),
    summary: cartStore.getSummary(),
  });
}

function deleteCartItem(req, res) {
  const productId = parsePositiveInteger(req.params.id);
  if (!productId) {
    return res.status(400).json({
      error: "Invalid cart item ID. Must be a positive integer product ID.",
    });
  }

  const removed = cartStore.removeItem(productId);
  if (!removed) {
    return res.status(404).json({
      error: `Cart item with product ID ${productId} not found.`,
    });
  }

  res.json({
    message: "Item removed from cart.",
    removedItem: removed,
    items: cartStore.getItems(),
    summary: cartStore.getSummary(),
  });
}

function clearCart(req, res) {
  const clearedCount = cartStore.clearCart();
  res.json({
    message: "Cart cleared.",
    clearedCount,
    items: [],
    summary: cartStore.getSummary(),
  });
}

function getCartSummary(req, res) {
  res.json(cartStore.getSummary());
}

module.exports = {
  addToCart,
  getCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
  getCartSummary,
};
