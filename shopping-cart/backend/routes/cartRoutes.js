const express = require("express");
const {
  addToCart,
  getCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
  getCartSummary,
} = require("../controllers/cartController");

const router = express.Router();

// Register /summary before /:id so Express does not treat "summary" as an ID.
router.get("/summary", getCartSummary);
router.post("/", addToCart);
router.get("/", getCart);
router.put("/:id", updateCartItem);
router.delete("/:id", deleteCartItem);
router.delete("/", clearCart);

module.exports = router;
