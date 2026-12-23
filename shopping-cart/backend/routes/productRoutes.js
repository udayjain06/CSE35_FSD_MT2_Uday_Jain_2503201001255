const express = require("express");
const {
  listProducts,
  getProduct,
  search,
} = require("../controllers/productController");

const router = express.Router();

// Register /search before /:id so Express does not treat "search" as an ID.
router.get("/", listProducts);
router.get("/search", search);
router.get("/:id", getProduct);

module.exports = router;
