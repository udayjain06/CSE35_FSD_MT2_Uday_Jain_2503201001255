/**
 * In-memory shopping cart store.
 *
 * NOTE: This is NOT a persistent database.
 * - Cart data stays in memory only while the Express server process is running.
 * - Restarting the backend resets/clears the cart.
 * - All connected clients share this single cart instance.
 */
const cartMap = new Map();

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatCartItem(entry) {
  const { product, quantity } = entry;
  const price = Number(product.price) || 0;
  const discountPercentage = Number(product.discountPercentage) || 0;
  const subtotal = roundCurrency(price * quantity);
  const discountAmount = roundCurrency((subtotal * discountPercentage) / 100);
  const finalPrice = roundCurrency(subtotal - discountAmount);

  return {
    id: product.id,
    productId: product.id,
    quantity,
    product,
    subtotal,
    discountAmount,
    finalPrice,
  };
}

function getItems() {
  return Array.from(cartMap.values()).map(formatCartItem);
}

function addItem(product, quantity) {
  const existing = cartMap.get(product.id);
  if (existing) {
    existing.quantity += quantity;
    existing.product = product;
    cartMap.set(product.id, existing);
    return formatCartItem(existing);
  }

  const newEntry = { product, quantity };
  cartMap.set(product.id, newEntry);
  return formatCartItem(newEntry);
}

function updateItemQuantity(productId, quantity) {
  const existing = cartMap.get(productId);
  if (!existing) {
    return null;
  }

  existing.quantity = quantity;
  cartMap.set(productId, existing);
  return formatCartItem(existing);
}

function removeItem(productId) {
  const existing = cartMap.get(productId);
  if (!existing) {
    return null;
  }

  cartMap.delete(productId);
  return formatCartItem(existing);
}

function clearCart() {
  const clearedCount = cartMap.size;
  cartMap.clear();
  return clearedCount;
}

function getSummary() {
  const items = getItems();
  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = roundCurrency(
    items.reduce((sum, item) => sum + item.subtotal, 0)
  );
  const totalDiscount = roundCurrency(
    items.reduce((sum, item) => sum + item.discountAmount, 0)
  );
  const finalAmount = roundCurrency(totalPrice - totalDiscount);

  return {
    totalItems,
    totalQuantity,
    totalPrice,
    totalDiscount,
    finalAmount,
  };
}

module.exports = {
  getItems,
  addItem,
  updateItemQuantity,
  removeItem,
  clearCart,
  getSummary,
};
