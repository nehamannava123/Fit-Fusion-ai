const express = require("express");
const path = require("path");
const fs = require("fs");
const { recommend } = require("./recommend");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

const products = JSON.parse(
  fs.readFileSync(path.join(__dirname, "data", "products.json"), "utf-8")
);

app.get("/api/products", (req, res) => {
  const { category } = req.query;
  const result = category
    ? products.filter((p) => p.category === category)
    : products;
  res.json(result);
});

app.get("/api/products/:id", (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

app.post("/api/recommend", (req, res) => {
  const { productIds } = req.body;
  if (!Array.isArray(productIds) || productIds.length === 0) {
    return res.status(400).json({ error: "productIds array required" });
  }
  const outfit = products.filter((p) => productIds.includes(p.id));
  if (outfit.length === 0) {
    return res.status(404).json({ error: "No matching products found" });
  }
  const recommendations = recommend(outfit, products, 5);
  res.json({ outfit: outfit.map((p) => p.id), recommendations });
});

app.listen(PORT, () => {
  console.log(`LOOM is running → http://localhost:${PORT}`);
});
