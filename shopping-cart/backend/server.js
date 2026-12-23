require("dotenv").config();

const express = require("express");
const cors = require("cors");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN;

app.use(
  cors(
    CLIENT_ORIGIN
      ? { origin: CLIENT_ORIGIN.split(",").map((o) => o.trim()) }
      : undefined
  )
);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "ShopEase backend is running." });
});

app.use("/products", productRoutes);
app.use("/cart", cartRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error.";

  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  }

  res.status(statusCode).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`ShopEase backend listening on http://localhost:${PORT}`);
  console.log(
    "Note: Cart data is stored in memory and will reset when the server restarts."
  );
});
