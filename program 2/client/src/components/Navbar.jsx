import { useState } from "react";
import "../styles/Navbar.css";

const Icons = {
    Menu: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
    ),
    Close: () => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    ),
    Home: () => (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
        </svg>
    ),
    Shopping: () => (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
    ),
    Orders: () => (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
    ),
    Profile: () => (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
        </svg>
    ),
    Contact: () => (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
        </svg>
    ),
    Cart: () => (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
    ),
    Logout: () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
    )
};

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
            <aside className={`left-taskbar ${open ? "expanded" : "collapsed"}`} aria-label="Left Taskbar">
                <button
                    className="taskbar-toggle-btn"
                    onClick={() => setOpen((prev) => !prev)}
                    title={open ? "Close Taskbar" : "Open Taskbar"}
                    aria-expanded={open}
                >
                    <span className="hamburger-icon">
                        {open ? <Icons.Close /> : <Icons.Menu />}
                    </span>
                    {open && <span className="taskbar-brand-name">StudentMart</span>}
                </button>

                {!open ? (
                    <div className="taskbar-mini-icons">
                        <button
                            className={`mini-icon-btn ${page === "home" ? "active" : ""}`}
                            onClick={() => navigateTo("home")}
                            title="Home"
                            aria-label="Home"
                        >
                            <Icons.Home />
                        </button>
                        <button
                            className={`mini-icon-btn ${page === "shopping" ? "active" : ""}`}
                            onClick={() => navigateTo("shopping")}
                            title="Shopping"
                            aria-label="Shopping"
                        >
                            <Icons.Shopping />
                        </button>
                        {user && (
                            <button
                                className={`mini-icon-btn ${page === "orders" ? "active" : ""}`}
                                onClick={() => navigateTo("orders")}
                                title="Order History"
                                aria-label="Order History"
                            >
                                <Icons.Orders />
                            </button>
                        )}
                        {user && (
                            <button
                                className={`mini-icon-btn ${page === "dashboard" ? "active" : ""}`}
                                onClick={() => navigateTo("dashboard")}
                                title="Profile"
                                aria-label="Profile"
                            >
                                <Icons.Profile />
                            </button>
                        )}
                        <button
                            className={`mini-icon-btn ${page === "contact" ? "active" : ""}`}
                            onClick={() => navigateTo("contact")}
                            title="Contact"
                            aria-label="Contact"
                        >
                            <Icons.Contact />
                        </button>
                        <button
                            className="mini-icon-btn cart-mini"
                            onClick={handleCartClick}
                            title="Cart"
                            aria-label="Cart"
                        >
                            <Icons.Cart />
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
                                <Icons.Home /> Home
                            </button>
                            <button
                                className={`taskbar-item ${page === "shopping" ? "active" : ""}`}
                                onClick={() => navigateTo("shopping")}
                            >
                                <Icons.Shopping /> Shopping
                            </button>
                            <button
                                className={`taskbar-item ${page === "orders" ? "active" : ""}`}
                                onClick={() => navigateTo(user ? "orders" : "login")}
                            >
                                <Icons.Orders /> Order History
                            </button>
                            {user && (
                                <button
                                    className={`taskbar-item ${page === "dashboard" ? "active" : ""}`}
                                    onClick={() => navigateTo("dashboard")}
                                >
                                    <Icons.Profile /> Profile
                                </button>
                            )}
                            <button
                                className={`taskbar-item ${page === "contact" ? "active" : ""}`}
                                onClick={() => navigateTo("contact")}
                            >
                                <Icons.Contact /> Contact
                            </button>
                        </nav>

                        <div className="taskbar-bottom-actions">
                            <button className="taskbar-cart-btn" onClick={handleCartClick}>
                                <span className="cart-btn-label">
                                    <Icons.Cart /> Cart
                                </span>
                                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                            </button>

                            {user ? (
                                <button className="taskbar-auth-btn logout" onClick={handleLogoutClick}>
                                    <Icons.Logout /> Logout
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
