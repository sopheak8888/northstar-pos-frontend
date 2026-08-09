"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  Boxes,
  CircleDollarSign,
  ImagePlus,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { API_URL } from "@/lib/api";
import { productImageBucket, supabase } from "@/lib/supabase";

type Product = { id: number; name: string; price: number; stock: number; imageUrl: string | null };
type ProductInput = Omit<Product, "id">;
type SaleItem = { id: number; productName: string; quantity: number; subtotal: number };
type Sale = { id: number; createdAt: string; total: number; items: SaleItem[] };
type Cart = Record<number, number>;
/** Email/password sessions come from Spring; Google/Apple still come from Supabase. */
type Auth = { token: string; email: string; provider: "spring" | "supabase" };

const AUTH_KEY = "pos.auth";

function supabaseAuth(session: Session): Auth {
  return { token: session.access_token, email: session.user.email ?? "", provider: "supabase" };
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function AuthScreen({ onAuthenticated }: { onAuthenticated: (auth: Auth) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const form = new FormData(event.currentTarget);
    const credentials = { email: String(form.get("email")), password: String(form.get("password")) };

    try {
      const response = await fetch(`${API_URL}/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) return setNotice(body.message ?? `Could not ${mode === "login" ? "sign in" : "register"}`);
      const auth: Auth = { token: body.token, email: body.email, provider: "spring" };
      localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
      onAuthenticated(auth);
    } catch {
      setNotice("Could not reach the server. It may still be waking up — try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  async function oauth(provider: "google" | "apple") {
    setBusy(true);
    setNotice("");
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      setBusy(false);
      setNotice(error.message);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-blue-500/25 blur-3xl" />
        <div className="absolute -bottom-28 -left-24 size-96 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="relative flex items-center gap-3 text-lg font-semibold">
          <span className="grid size-10 place-items-center rounded-xl bg-blue-500"><Sparkles className="size-5" /></span>
          Northstar POS
        </div>
        <div className="relative max-w-xl">
          <Badge className="mb-6 border-white/15 bg-white/10 text-white">Secure retail workspace</Badge>
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-[-0.05em]">Your products, sales, and stock in one calm workspace.</h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">Fast checkout, simple inventory controls, and product images backed by Supabase Storage.</p>
        </div>
        <p className="relative text-sm text-slate-500">Built for focused teams who want fewer clicks.</p>
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <Card className="w-full max-w-md border-slate-200/80 shadow-xl shadow-slate-200/60">
          <CardHeader className="space-y-3 pb-4">
            <div className="grid size-11 place-items-center rounded-xl bg-blue-600 text-white lg:hidden"><Sparkles className="size-5" /></div>
            <CardTitle className="text-2xl">{mode === "login" ? "Welcome back" : "Create your account"}</CardTitle>
            <CardDescription>{mode === "login" ? "Sign in to open your POS workspace." : "Set up secure access to your store."}</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={submit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required />
              </div>
              {notice && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{notice}</p>}
              <Button className="w-full" size="lg" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</Button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-muted-foreground">
              <span className="h-px flex-1 bg-border" />or continue with<span className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button type="button" variant="outline" size="lg" disabled={busy} onClick={() => void oauth("google")}>
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
                  <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z" />
                  <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
                </svg>
                Google
              </Button>
              <Button type="button" variant="outline" size="lg" disabled={busy} onClick={() => void oauth("apple")}>
                <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
                  <path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.2-2.8.9-3.5.9-.7 0-1.9-.8-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.5.8 1.1 1.7 2.4 3 2.4 1.2 0 1.6-.8 3.1-.8 1.4 0 1.8.8 3.1.8 1.3 0 2.1-1.1 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.6-1-2.7-4.1ZM14.2 5.1c.7-.8 1.1-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4Z" />
                </svg>
                Apple
              </Button>
            </div>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "login" ? "New to Northstar?" : "Already have an account?"}{" "}
              <button className="font-medium text-primary hover:underline" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setNotice(""); }}>
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function ProductDialog({ open, product, onOpenChange, onSave, onUpload }: {
  open: boolean;
  product: Product | null;
  onOpenChange: (open: boolean) => void;
  onSave: (input: ProductInput, uploadedPath: string | null) => Promise<void>;
  onUpload: (file: File) => Promise<{ url: string; path: string }>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const file = form.get("image");
    let imageUrl = product?.imageUrl ?? null;
    let uploadedPath: string | null = null;

    try {
      if (file instanceof File && file.size) {
        if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
        if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
        const uploaded = await onUpload(file);
        uploadedPath = uploaded.path;
        imageUrl = uploaded.url;
      }
      await onSave({
        name: String(form.get("name")).trim(),
        price: Number(form.get("price")),
        stock: Number(form.get("stock")),
        imageUrl,
      }, uploadedPath);
      onOpenChange(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save product");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent key={product?.id ?? "new"}>
        <DialogHeader>
          <DialogTitle>{product ? "Edit product" : "Add product"}</DialogTitle>
          <DialogDescription>Update the item details and optionally attach a product image.</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-2">
            <Label htmlFor="product-name">Product name</Label>
            <Input id="product-name" name="name" defaultValue={product?.name} maxLength={120} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="product-price">Price</Label>
              <Input id="product-price" name="price" type="number" min="0.01" step="0.01" defaultValue={product?.price} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-stock">Stock</Label>
              <Input id="product-stock" name="stock" type="number" min="0" step="1" defaultValue={product?.stock} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-image">Product image</Label>
            <Input id="product-image" name="image" type="file" accept="image/*" />
            <p className="text-xs text-muted-foreground">JPG, PNG, WebP, or GIF up to 5 MB.</p>
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : product ? "Save changes" : "Add product"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function storagePath(imageUrl: string) {
  const marker = `/storage/v1/object/public/${productImageBucket}/`;
  try {
    const pathname = new URL(imageUrl).pathname;
    const start = pathname.indexOf(marker);
    return start < 0 ? null : decodeURIComponent(pathname.slice(start + marker.length));
  } catch {
    return null;
  }
}

export default function Home() {
  const [auth, setAuth] = useState<Auth | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [cart, setCart] = useState<Cart>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const signOut = useCallback(async () => {
    localStorage.removeItem(AUTH_KEY);
    setAuth(null);
    await supabase.auth.signOut();
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_KEY);
    if (stored) setAuth(JSON.parse(stored) as Auth);

    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) setAuth(supabaseAuth(data.session));
      setAuthReady(true);
    });
    // Only reacts to sign-ins and token refreshes; sign-out is handled explicitly so a
    // Supabase null event cannot clobber a Spring session.
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) {
        localStorage.removeItem(AUTH_KEY);
        setAuth(supabaseAuth(nextSession));
      }
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const api = useCallback(async (path: string, init?: RequestInit) => {
    if (!auth) throw new Error("Please sign in again");
    const isFormData = init?.body instanceof FormData;
    const response = await fetch(`${API_URL}${path}`, {
      ...init,
      cache: "no-store",
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        Authorization: `Bearer ${auth.token}`,
        ...init?.headers,
      },
    });
    if (response.status === 401) {
      await signOut();
      throw new Error("Your session expired — please sign in again");
    }
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message ?? `Request failed (${response.status})`);
    }
    return response;
  }, [auth, signOut]);

  const loadData = useCallback(async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const [productResponse, saleResponse] = await Promise.all([api("/products"), api("/sales")]);
      setProducts(await productResponse.json());
      setSales(await saleResponse.json());
      setMessage("");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not load data");
    } finally {
      setLoading(false);
    }
  }, [api, auth]);

  useEffect(() => { void loadData(); }, [loadData]);

  const cartItems = useMemo(() => products.filter((product) => cart[product.id]).map((product) => ({ product, quantity: cart[product.id] })), [cart, products]);
  const total = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const inventoryValue = products.reduce((sum, product) => sum + product.price * product.stock, 0);
  const lowStock = products.filter((product) => product.stock < 10).length;

  function changeQuantity(product: Product, quantity: number) {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[product.id];
      else next[product.id] = Math.min(quantity, product.stock);
      return next;
    });
  }

  async function uploadImage(file: File) {
    const body = new FormData();
    body.append("file", file);
    const response = await api("/images", { method: "POST", body });
    return (await response.json()) as { url: string; path: string };
  }

  async function removeImage(imageUrl: string | null) {
    const path = imageUrl ? storagePath(imageUrl) : null;
    if (path) await removeImageAt(path);
  }

  async function removeImageAt(path: string) {
    // A failed cleanup must not mask the error that triggered it.
    await api(`/images?path=${encodeURIComponent(path)}`, { method: "DELETE" }).catch(() => {});
  }

  async function saveProduct(input: ProductInput, uploadedPath: string | null) {
    try {
      await api(editingProduct ? `/products/${editingProduct.id}` : "/products", {
        method: editingProduct ? "PUT" : "POST",
        body: JSON.stringify(input),
      });
      if (editingProduct?.imageUrl && editingProduct.imageUrl !== input.imageUrl) await removeImage(editingProduct.imageUrl);
      await loadData();
      setMessage(editingProduct ? "Product updated" : "Product added");
    } catch (cause) {
      if (uploadedPath) await removeImageAt(uploadedPath);
      throw cause;
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    try {
      await api(`/products/${product.id}`, { method: "DELETE" });
      await removeImage(product.imageUrl);
      setCart((current) => { const next = { ...current }; delete next[product.id]; return next; });
      await loadData();
      setMessage("Product deleted");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Could not delete product");
    }
  }

  async function checkout() {
    if (!cartItems.length) return;
    setCheckingOut(true);
    try {
      const response = await api("/sales", {
        method: "POST",
        body: JSON.stringify({ items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity })) }),
      });
      const sale: Sale = await response.json();
      setCart({});
      await loadData();
      setMessage(`Sale #${sale.id} completed`);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  }

  if (!authReady) return <main className="grid min-h-screen place-items-center"><RefreshCw className="size-6 animate-spin text-primary" /></main>;
  if (!auth) return <AuthScreen onAuthenticated={setAuth} />;

  return (
    <main className="min-h-screen">
      <header className="border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200"><Sparkles className="size-5" /></span>
            <div><p className="font-semibold leading-tight">Northstar POS</p><p className="text-xs text-muted-foreground">Inventory & checkout</p></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:block">{auth.email}</span>
            <Button variant="outline" size="sm" onClick={() => void signOut()}><LogOut /> Sign out</Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-600">STORE OVERVIEW</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Good to see you.</h1>
            <p className="mt-2 text-muted-foreground">Manage inventory and keep the counter moving.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void loadData()} disabled={loading}><RefreshCw className={loading ? "animate-spin" : ""} /> Refresh</Button>
            <Button onClick={() => { setEditingProduct(null); setProductDialogOpen(true); }}><Plus /> Add product</Button>
          </div>
        </section>

        {message && <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">{message}</div>}

        <section className="grid gap-4 sm:grid-cols-3">
          <Card><CardContent className="flex items-center gap-4 p-5"><span className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><Boxes /></span><div><p className="text-2xl font-semibold">{products.length}</p><p className="text-sm text-muted-foreground">Active products</p></div></CardContent></Card>
          <Card><CardContent className="flex items-center gap-4 p-5"><span className="grid size-11 place-items-center rounded-xl bg-amber-50 text-amber-600"><TriangleAlert /></span><div><p className="text-2xl font-semibold">{lowStock}</p><p className="text-sm text-muted-foreground">Low-stock items</p></div></CardContent></Card>
          <Card><CardContent className="flex items-center gap-4 p-5"><span className="grid size-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><CircleDollarSign /></span><div><p className="text-2xl font-semibold">{money.format(inventoryValue)}</p><p className="text-sm text-muted-foreground">Inventory value</p></div></CardContent></Card>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          <section>
            <div className="mb-4 flex items-center justify-between"><div><h2 className="text-xl font-semibold">Products</h2><p className="text-sm text-muted-foreground">Click an item to add it to the current sale.</p></div><Badge variant="secondary">{products.length} items</Badge></div>
            {products.length === 0 ? (
              <Card><CardContent className="grid min-h-72 place-items-center text-center"><div><ImagePlus className="mx-auto mb-3 size-9 text-muted-foreground" /><h3 className="font-medium">No products yet</h3><p className="mt-1 text-sm text-muted-foreground">Add your first product to start selling.</p></div></CardContent></Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <Card className="group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md" key={product.id}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 to-blue-50">
                      {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="size-full object-cover transition duration-300 group-hover:scale-105" /> : <Package className="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 text-slate-300" />}
                      <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                        <Button className="bg-white/95" variant="outline" size="icon" aria-label={`Edit ${product.name}`} onClick={() => { setEditingProduct(product); setProductDialogOpen(true); }}><Pencil /></Button>
                        <Button className="bg-white/95 text-red-600 hover:bg-red-50" variant="outline" size="icon" aria-label={`Delete ${product.name}`} onClick={() => void deleteProduct(product)}><Trash2 /></Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div><h3 className="font-semibold">{product.name}</h3><p className="mt-1 text-lg font-semibold text-blue-600">{money.format(product.price)}</p></div>
                        <Badge variant={product.stock < 10 ? "destructive" : "secondary"}>{product.stock} left</Badge>
                      </div>
                      <Button className="w-full" variant="secondary" disabled={product.stock === 0 || cart[product.id] === product.stock} onClick={() => changeQuantity(product, (cart[product.id] ?? 0) + 1)}><ShoppingBag /> Add to sale</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          <Card className="sticky top-5">
            <CardHeader><div className="flex items-center justify-between"><CardTitle>Current sale</CardTitle><Badge variant="outline">{cartItems.reduce((sum, item) => sum + item.quantity, 0)} units</Badge></div><CardDescription>Review quantities before checkout.</CardDescription></CardHeader>
            <CardContent>
              {cartItems.length === 0 ? <div className="grid min-h-40 place-items-center rounded-xl border border-dashed text-center"><div><ShoppingBag className="mx-auto mb-2 size-8 text-muted-foreground" /><p className="text-sm font-medium">Your cart is empty</p><p className="mt-1 text-xs text-muted-foreground">Add a product to begin.</p></div></div> : (
                <div className="divide-y">
                  {cartItems.map(({ product, quantity }) => (
                    <div className="flex items-center justify-between gap-3 py-4 first:pt-0" key={product.id}>
                      <div className="min-w-0"><p className="truncate text-sm font-medium">{product.name}</p><p className="text-xs text-muted-foreground">{money.format(product.price)} each</p></div>
                      <div className="flex items-center gap-2"><Button variant="outline" size="icon" className="size-8" aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product, quantity - 1)}>−</Button><span className="w-5 text-center text-sm">{quantity}</span><Button variant="outline" size="icon" className="size-8" aria-label={`Add one ${product.name}`} disabled={quantity >= product.stock} onClick={() => changeQuantity(product, quantity + 1)}>+</Button></div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-5 flex items-end justify-between border-t pt-5"><div><p className="text-xs uppercase tracking-wider text-muted-foreground">Total</p><p className="mt-1 text-3xl font-semibold">{money.format(total)}</p></div></div>
              <Button className="mt-5 w-full" size="lg" disabled={!cartItems.length || checkingOut} onClick={() => void checkout()}>{checkingOut ? "Processing…" : "Complete checkout"}</Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><div className="flex items-center justify-between"><div><CardTitle>Recent sales</CardTitle><CardDescription className="mt-1">Your latest 10 completed transactions.</CardDescription></div><Badge variant="secondary">{sales.length}</Badge></div></CardHeader>
          <CardContent>
            {sales.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">No sales yet.</p> : <div className="divide-y">{sales.map((sale) => <div className="grid grid-cols-[1fr_auto] items-center gap-4 py-4 sm:grid-cols-[1fr_auto_auto]" key={sale.id}><div><p className="text-sm font-medium">Sale #{sale.id}</p><p className="text-xs text-muted-foreground">{new Date(sale.createdAt).toLocaleString()}</p></div><span className="hidden text-sm text-muted-foreground sm:block">{sale.items.reduce((sum, item) => sum + item.quantity, 0)} units</span><p className="font-semibold">{money.format(sale.total)}</p></div>)}</div>}
          </CardContent>
        </Card>
      </div>

      <ProductDialog open={productDialogOpen} product={editingProduct} onOpenChange={setProductDialogOpen} onSave={saveProduct} onUpload={uploadImage} />
    </main>
  );
}
