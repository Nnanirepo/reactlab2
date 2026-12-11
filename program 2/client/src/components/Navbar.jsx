import { useState } from "react";
import "../styles/Navbar.css";

function Navbar({ page, setPage, user, onLogout, cartCount, onOpenCart }) {
    const [open, setOpen] = useState(false);

    const navigateTo = (target) => {
        setPage(target);
        setOpen(false);
    };

    const handleCartClick = () => {
        setOpen(false);
        onOpenCart();
    };

    const handleLogoutClick = () => {
        setOpen(false);
        onLogout();
    };

    return (
        <>
            {/* Compact Left Taskbar Rail / Trigger */}
            <aside className={`left-taskbar ${open ? "expanded" : "collapsed"}`} aria-label="Left Taskbar">
                <button
                    className="taskbar-toggle-btn"
                    onClick={() => setOpen((prev) => !prev)}
                    title={open ? "Close Taskbar" : "Open Taskbar"}
                    aria-expanded={open}
                >
                    <span className="hamburger-icon">{open ? "✕" : "☰"}</span>
                    {open && <span className="taskbar-brand-name">StudentMart</span>}
                </button>

                {!open ? (
                    <div className="taskbar-mini-icons">
                        <button
                            className={`mini-icon-btn ${page === "home" ? "active" : ""}`}
                            onClick={() => navigateTo("home")}
                            title="Home"
                        >
                            🏠
                        </button>
                        <button
                            className={`mini-icon-btn ${page === "shopping" ? "active" : ""}`}
                            onClick={() => navigateTo("shopping")}
                            title="Shopping"
                        >
                            🛍️
                        </button>
                        {user && (
                            <button
                                className={`mini-icon-btn ${page === "orders" ? "active" : ""}`}
                                onClick={() => navigateTo("orders")}
                                title="Order History"
                            >
                                📦
                            </button>
                        )}
                        {user && (
                            <button
                                className={`mini-icon-btn ${page === "dashboard" ? "active" : ""}`}
                                onClick={() => navigateTo("dashboard")}
                                title="Profile"
                            >
                                👤
                            </button>
                        )}
                        <button
                            className={`mini-icon-btn ${page === "contact" ? "active" : ""}`}
                            onClick={() => navigateTo("contact")}
                            title="Contact"
                        >
                            ✉️
                        </button>
                        <button
                            className="mini-icon-btn cart-mini"
                            onClick={handleCartClick}
                            title="Cart"
                        >
                            🛒
                            {cartCount > 0 && <span className="mini-cart-dot">{cartCount}</span>}
                        </button>
                    </div>
                ) : (
                    <div className="taskbar-menu-content">
                        {user && (
                            <div className="taskbar-user-pill">
                                <div className="taskbar-user-avatar">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="taskbar-user-meta">
                                    <strong>{user.name}</strong>
                                    <span>{user.email}</span>
                                </div>
                            </div>
                        )}

                        <div className="taskbar-section-label">Menu</div>
                        <nav className="taskbar-nav-list">
                            <button
                                className={`taskbar-item ${page === "home" ? "active" : ""}`}
                                onClick={() => navigateTo("home")}
                            >
                                <span>🏠</span> Home
                            </button>
                            <button
                                className={`taskbar-item ${page === "shopping" ? "active" : ""}`}
                                onClick={() => navigateTo("shopping")}
                            >
                                <span>🛍️</span> Shopping
                            </button>
                            <button
                                className={`taskbar-item ${page === "orders" ? "active" : ""}`}
                                onClick={() => navigateTo(user ? "orders" : "login")}
                            >
                                <span>📦</span> Order History
                            </button>
                            {user && (
                                <button
                                    className={`taskbar-item ${page === "dashboard" ? "active" : ""}`}
                                    onClick={() => navigateTo("dashboard")}
                                >
                                    <span>👤</span> Profile
                                </button>
                            )}
                            <button
                                className={`taskbar-item ${page === "contact" ? "active" : ""}`}
                                onClick={() => navigateTo("contact")}
                            >
                                <span>✉️</span> Contact
                            </button>
                        </nav>

                        <div className="taskbar-bottom-actions">
                            <button className="taskbar-cart-btn" onClick={handleCartClick}>
                                <span>🛒 Cart</span>
                                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                            </button>

                            {user ? (
                                <button className="taskbar-auth-btn logout" onClick={handleLogoutClick}>
                                    🚪 Logout
                                </button>
                            ) : (
                                <div className="taskbar-auth-group">
                                    <button
                                        className="taskbar-auth-btn primary"
                                        onClick={() => navigateTo("login")}
                                    >
                                        Login
                                    </button>
                                    <button
                                        className="taskbar-auth-btn secondary"
                                        onClick={() => navigateTo("register")}
                                    >
                                        Sign Up
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </aside>

            {open && (
                <div className="taskbar-backdrop" onClick={() => setOpen(false)} />
            )}
        </>
    );
}

export default Navbar;
