"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Product = { id: number; name: string; price: number; stock: number };
type SaleItem = { id: number; productName: string; quantity: number; subtotal: number };
type Sale = { id: number; createdAt: string; total: number; items: SaleItem[] };
type Cart = Record<number, number>;

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [message, setMessage] = useState("Loading products…");
  const [checkingOut, setCheckingOut] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [productResponse, saleResponse] = await Promise.all([
        fetch(`${API_URL}/products`, { cache: "no-store" }),
        fetch(`${API_URL}/sales`, { cache: "no-store" }),
      ]);
      if (!productResponse.ok || !saleResponse.ok) throw new Error("The API is unavailable");
      setProducts(await productResponse.json());
      setSales(await saleResponse.json());
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load data");
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const cartItems = useMemo(
    () => products.filter((product) => cart[product.id]).map((product) => ({
      product,
      quantity: cart[product.id],
    })),
    [cart, products],
  );
  const total = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );

  function changeQuantity(product: Product, quantity: number) {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[product.id];
      else next[product.id] = Math.min(quantity, product.stock);
      return next;
    });
  }

  async function checkout() {
    if (!cartItems.length) return;
    setCheckingOut(true);
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/sales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message ?? "Checkout failed");
      setCart({});
      await loadData();
      setMessage(`Sale #${body.id} completed`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <main>
      <header>
        <div>
          <p className="eyebrow">INTERVIEW DEMO</p>
          <h1>Counter POS</h1>
          <p className="subtitle">A small checkout flow, from shelf to sale.</p>
        </div>
        <div className="status">{message || `${products.length} products ready`}</div>
      </header>

      <div className="workspace">
        <section>
          <div className="section-heading">
            <h2>Products</h2>
            <button className="text-button" onClick={() => void loadData()}>Refresh</button>
          </div>
          <div className="products">
            {products.map((product) => (
              <article className="product" key={product.id}>
                <div>
                  <span className="stock">{product.stock} in stock</span>
                  <h3>{product.name}</h3>
                  <strong>{money.format(product.price)}</strong>
                </div>
                <button
                  onClick={() => changeQuantity(product, (cart[product.id] ?? 0) + 1)}
                  disabled={product.stock === 0 || cart[product.id] === product.stock}
                >Add</button>
              </article>
            ))}
          </div>
        </section>

        <aside>
          <div className="section-heading"><h2>Current sale</h2><span>{cartItems.length} items</span></div>
          {cartItems.length === 0 ? (
            <p className="empty">Your cart is empty. Add a product to begin.</p>
          ) : (
            <div className="cart-list">
              {cartItems.map(({ product, quantity }) => (
                <div className="cart-row" key={product.id}>
                  <div><b>{product.name}</b><small>{money.format(product.price)} each</small></div>
                  <div className="stepper">
                    <button aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product, quantity - 1)}>−</button>
                    <span>{quantity}</span>
                    <button aria-label={`Add one ${product.name}`} onClick={() => changeQuantity(product, quantity + 1)} disabled={quantity >= product.stock}>+</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="total"><span>Total</span><strong>{money.format(total)}</strong></div>
          <button className="checkout" onClick={() => void checkout()} disabled={!cartItems.length || checkingOut}>
            {checkingOut ? "Processing…" : "Complete checkout"}
          </button>
        </aside>
      </div>

      <section className="sales">
        <div className="section-heading"><h2>Recent sales</h2><span>Last 10</span></div>
        {sales.length === 0 ? <p className="empty">No sales yet.</p> : (
          <div className="sale-list">
            {sales.map((sale) => (
              <div className="sale-row" key={sale.id}>
                <div><b>Sale #{sale.id}</b><small>{new Date(sale.createdAt).toLocaleString()}</small></div>
                <span>{sale.items.reduce((sum, item) => sum + item.quantity, 0)} units</span>
                <strong>{money.format(sale.total)}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
