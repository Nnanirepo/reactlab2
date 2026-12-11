import "../styles/Navbar.css";

function Navbar({ page, setPage, user, onLogout, cartCount, onOpenCart }) {
    return (
        <header className="store-navbar">
            <div className="store-navbar-inner">
                <div className="store-brand" onClick={() => setPage("home")}>
                    <span className="store-logo-mark">S</span>
                    <span className="store-logo-text">StudentMart</span>
                </div>

                <nav className="store-nav-links" aria-label="Main Taskbar">
                    <button
                        className={`nav-link-btn ${page === "home" ? "active" : ""}`}
                        onClick={() => setPage("home")}
                    >
                        Home
                    </button>
                    <button
                        className={`nav-link-btn ${page === "shopping" ? "active" : ""}`}
                        onClick={() => setPage("shopping")}
                    >
                        Shopping
                    </button>
                    <button
                        className={`nav-link-btn ${page === "contact" ? "active" : ""}`}
                        onClick={() => setPage("contact")}
                    >
                        Contact
                    </button>
                    {user && (
                        <>
                            <button
                                className={`nav-link-btn ${page === "orders" ? "active" : ""}`}
                                onClick={() => setPage("orders")}
                            >
                                Orders
                            </button>
                            <button
                                className={`nav-link-btn ${page === "dashboard" ? "active" : ""}`}
                                onClick={() => setPage("dashboard")}
                            >
                                Profile
                            </button>
                        </>
                    )}
                </nav>

                <div className="store-nav-actions">
                    <button className="cart-btn" onClick={onOpenCart}>
                        <span>🛒 Cart</span>
                        {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                    </button>

                    {user ? (
                        <div className="user-actions">
                            <span className="nav-user-name" onClick={() => setPage("dashboard")}>
                                Hi, {user.name.split(" ")[0]}
                            </span>
                            <button className="nav-auth-btn logout" onClick={onLogout}>
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="user-actions">
                            <button
                                className="nav-auth-btn secondary"
                                onClick={() => setPage("login")}
                            >
                                Login
                            </button>
                            <button
                                className="nav-auth-btn primary"
                                onClick={() => setPage("register")}
                            >
                                Sign Up
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
