const express = require("express");
const db = require("./db");

const app = express();
const PORT = 5000;

// Middleware
app.use(express.json());

// Root route (just for sanity check)
app.get("/", (req, res) => {
  res.send("Backend is running");
});

/**
 * PRODUCTS APIs
 */

// Get all products
app.get("/products", (req, res) => {
  db.all("SELECT * FROM products", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Add a product
app.post("/products", (req, res) => {
  const { name, price, stock } = req.body;

  if (!name || price == null || stock == null) {
    return res.status(400).json({ error: "Missing fields" });
  }

  const query = `
    INSERT INTO products (name, price, stock)
    VALUES (?, ?, ?)
  `;

  db.run(query, [name, price, stock], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      success: true,
      productId: this.lastID,
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
