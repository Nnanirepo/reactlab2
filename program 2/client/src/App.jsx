import { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Contact from "./components/Contact";
import Register from "./components/Register";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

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

    const handleCheckout = () => {
        if (!user) {
            setCartOpen(false);
            setPage("login");
            return;
        }
        setCheckoutSuccess(true);
        setCart([]);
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
                                    ✓ Order placed successfully! Thank you for shopping with StudentMart.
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
                                <button className="checkout-btn" onClick={handleCheckout}>
                                    {user ? "Place Order" : "Login to Checkout"}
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
