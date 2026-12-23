const {
  getAllProducts,
  getProductById,
  searchProducts,
} = require("../services/productService");

function parsePositiveId(value) {
  if (!/^\d+$/.test(String(value))) {
    return null;
  }
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

async function listProducts(req, res, next) {
  try {
    const data = await getAllProducts();
    res.json(data);
  } catch (error) {
    next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const productId = parsePositiveId(req.params.id);
    if (!productId) {
      return res.status(400).json({
        error: "Invalid product ID. Must be a positive integer.",
      });
    }

    const product = await getProductById(productId);
    res.json(product);
  } catch (error) {
    next(error);
  }
}

async function search(req, res, next) {
  try {
    const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (!query) {
      return res.status(400).json({
        error: "Search query parameter 'q' is required and cannot be empty.",
      });
    }

    const data = await searchProducts(query);
    res.json(data);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listProducts,
  getProduct,
  search,
};
