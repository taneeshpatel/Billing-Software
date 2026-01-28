const API_BASE_URL = "http://localhost:5000";

/* PRODUCTS */

export const getProducts = async () => {
  const res = await fetch(`${API_BASE_URL}/products`);
  if (!res.ok) throw new Error("Failed to fetch products");
  return res.json();
};

export const addProduct = async (product: {
  name: string;
  price: number;
  stock: number;
}) => {
  const res = await fetch(`${API_BASE_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product),
  });

  if (!res.ok) throw new Error("Failed to add product");
  return res.json();
};
