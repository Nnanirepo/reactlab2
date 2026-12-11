import { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Contact from "./components/Contact";
import OrderHistory from "./components/OrderHistory";
import Register from "./components/Register";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import { API_BASE } from "./api";

import "./App.css";

function App() {
    const [page, setPage] = useState("home");
    const [user, setUser] = useState(null);
    const [cart, setCart] = useState(() => {
        try {
            const saved = localStorage.getItem("cart");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [cartOpen, setCartOpen] = useState(false);
    const [checkoutSuccess, setCheckoutSuccess] = useState(false);
    const [checkoutError, setCheckoutError] = useState("");
    const [placingOrder, setPlacingOrder] = useState(false);

    // Load user from localStorage if token exists
    useEffect(() => {
        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("user");
        if (token && savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
            }
        }
    }, []);

    // Persist cart in localStorage
    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    const handleRegisterSuccess = () => {
        setPage("login");
    };

    const handleLoginSuccess = () => {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                setUser(null);
            }
        }
        setPage("home");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        setPage("home");
    };

    const handleAddToCart = (product) => {
        setCheckoutSuccess(false);
        setCheckoutError("");
        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                return prev.map((item) =>
                    item.id === product.id
                        ? { ...item, qty: item.qty + 1 }
                        : item
                );
            }
            return [...prev, { ...product, qty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setCart((prev) =>
            prev
                .map((item) =>
                    item.id === id ? { ...item, qty: item.qty + delta } : item
                )
                .filter((item) => item.qty > 0)
        );
    };

    const removeItem = (id) => {
        setCart((prev) => prev.filter((item) => item.id !== id));
    };

    const handleCheckout = async () => {
        const token = localStorage.getItem("token");
        if (!user || !token) {
            setCartOpen(false);
            setPage("login");
            return;
        }

        setPlacingOrder(true);
        setCheckoutError("");

        try {
            const res = await fetch(`${API_BASE}/api/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ items: cart })
            });

            const data = await res.json();

            if (res.status === 401) {
                handleLogout();
                setCartOpen(false);
                setPage("login");
                return;
            }

            if (!res.ok) {
                throw new Error(data.message || "Unable to place order");
            }

            setCheckoutSuccess(true);
            setCart([]);
        } catch (err) {
            setCheckoutError(err.message || "Unable to place order");
        } finally {
            setPlacingOrder(false);
        }
    };

    const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    return (
        <div className="app">
            <Navbar
                page={page}
                setPage={setPage}
                user={user}
                onLogout={handleLogout}
                cartCount={cartCount}
                onOpenCart={() => setCartOpen(true)}
            />

            <main className="app-main">
                {page === "home" && (
                    <Home
                        mode="home"
                        onNavigateShopping={() => setPage("shopping")}
                        onAddToCart={handleAddToCart}
                    />
                )}

                {page === "shopping" && (
                    <Home
                        mode="shopping"
                        onAddToCart={handleAddToCart}
                    />
                )}

                {page === "orders" && (
                    <OrderHistory
                        onShopNow={() => setPage("shopping")}
                        onLogout={handleLogout}
                    />
                )}

                {page === "contact" && <Contact />}

                {page === "register" && (
                    <Register
                        onRegisterSuccess={handleRegisterSuccess}
                        onLoginClick={() => setPage("login")}
                    />
                )}

                {page === "login" && (
                    <Login
                        onLoginSuccess={handleLoginSuccess}
                        onRegister={() => setPage("register")}
                    />
                )}

                {page === "dashboard" && (
                    <Dashboard
                        onLogout={handleLogout}
                        onViewProducts={() => setPage("shopping")}
                    />
                )}
            </main>

            <footer className="store-footer">
                <div className="store-footer-inner">
                    <span>© {new Date().getFullYear()} StudentMart — E-Commerce Platform</span>
                    <div className="footer-links">
                        <button onClick={() => setPage("home")}>Home</button>
                        <button onClick={() => setPage("shopping")}>Shopping</button>
                        {user && <button onClick={() => setPage("orders")}>Orders</button>}
                        <button onClick={() => setPage("contact")}>Contact</button>
                    </div>
                </div>
            </footer>

            {/* Slide-out Cart Drawer */}
            {cartOpen && (
                <div className="cart-overlay" onClick={() => setCartOpen(false)}>
                    <div
                        className="cart-drawer"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="cart-header">
                            <h2>Your Cart ({cartCount})</h2>
                            <button
                                className="cart-close-btn"
                                onClick={() => setCartOpen(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="cart-items">
                            {checkoutSuccess && (
                                <div className="checkout-msg">
                                    <p>✓ Order placed and saved to your Order History!</p>
                                    <button
                                        onClick={() => {
                                            setCartOpen(false);
                                            setPage("orders");
                                        }}
                                        style={{
                                            marginTop: "8px",
                                            padding: "7px 14px",
                                            border: "none",
                                            borderRadius: "6px",
                                            background: "#16a34a",
                                            color: "#ffffff",
                                            fontWeight: "700",
                                            cursor: "pointer"
                                        }}
                                    >
                                        View Order History →
                                    </button>
                                </div>
                            )}

                            {checkoutError && (
                                <div style={{ background: "#fef2f2", color: "#991b1b", padding: "10px 14px", borderRadius: "8px", fontSize: "13px", fontWeight: "600" }}>
                                    {checkoutError}
                                </div>
                            )}

                            {cart.length === 0 ? (
                                <p className="cart-empty">Your cart is empty.</p>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.id} className="cart-item">
                                        <img src={item.image} alt={item.name} />
                                        <div className="cart-item-details">
                                            <h4>{item.name}</h4>
                                            <p>₹{item.price.toLocaleString("en-IN")}</p>
                                            <button
                                                className="cart-remove-btn"
                                                onClick={() => removeItem(item.id)}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                        <div className="cart-qty-controls">
                                            <button onClick={() => updateQty(item.id, -1)}>
                                                -
                                            </button>
                                            <span>{item.qty}</span>
                                            <button onClick={() => updateQty(item.id, 1)}>
                                                +
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="cart-footer">
                                <div className="cart-total-row">
                                    <span>Subtotal</span>
                                    <span>₹{cartTotal.toLocaleString("en-IN")}</span>
                                </div>
                                <button
                                    className="checkout-btn"
                                    onClick={handleCheckout}
                                    disabled={placingOrder}
                                >
                                    {placingOrder
                                        ? "Placing Order..."
                                        : user
                                        ? "Place Order"
                                        : "Login to Checkout"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
