import { useState } from "react";
import "../styles/Home.css";

const FALLBACK_IMAGE =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="350" viewBox="0 0 500 350">
            <rect width="500" height="350" fill="#e2e8f0"/>
            <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="20" font-weight="600">StudentMart Item</text>
        </svg>`
    );

const PRODUCTS = [
    {
        id: 1,
        name: "Wireless Noise-Canceling Headphones",
        category: "Electronics",
        price: 2999,
        rating: "4.8",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80",
        description: "Over-ear Bluetooth 5.3 headphones with 40h battery life and deep bass."
    },
    {
        id: 2,
        name: "Classic Oversized Cotton Hoodie",
        category: "Clothes",
        price: 1299,
        rating: "4.7",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=500&q=80",
        description: "Heavyweight 100% combed cotton fleece hoodie for everyday comfort."
    },
    {
        id: 3,
        name: "Smart Fitness Watch Pro",
        category: "Electronics",
        price: 3499,
        rating: "4.6",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80",
        description: "AMOLED display, heart-rate monitor, sleep tracking, and 10-day battery."
    },
    {
        id: 4,
        name: "Slim Fit Denim Jacket",
        category: "Clothes",
        price: 1899,
        rating: "4.5",
        image: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=500&q=80",
        description: "Washed indigo denim jacket with classic button closure and side pockets."
    },
    {
        id: 5,
        name: "Mechanical Gaming Keyboard",
        category: "Electronics",
        price: 2499,
        rating: "4.9",
        image: "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=500&q=80",
        description: "Compact 75% tactile mechanical keyboard with customizable RGB backlight."
    },
    {
        id: 6,
        name: "Minimalist Leather Backpack",
        category: "Accessories",
        price: 1699,
        rating: "4.7",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=80",
        description: "Water-resistant 15.6-inch laptop compartment with padded shoulder straps."
    },
    {
        id: 7,
        name: "Breathable Running Sneakers",
        category: "Clothes",
        price: 2199,
        rating: "4.8",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80",
        description: "Lightweight mesh upper with responsive cushioned sole for all-day wear."
    },
    {
        id: 8,
        name: "Portable Bluetooth Speaker",
        category: "Electronics",
        price: 1599,
        rating: "4.6",
        image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=500&q=80",
        description: "360-degree stereo sound, IPX7 waterproof, and USB-C fast charging."
    },
    {
        id: 9,
        name: "Polarized Aviator Sunglasses",
        category: "Accessories",
        price: 799,
        rating: "4.5",
        image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=500&q=80",
        description: "UV400 protection lenses with lightweight stainless steel frame."
    },
    {
        id: 10,
        name: "USB-C Fast Charging Power Bank",
        category: "Electronics",
        price: 1499,
        rating: "4.7",
        image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=500&q=80",
        description: "20,000mAh high-capacity portable charger with 22.5W dual-port output."
    },
    {
        id: 11,
        name: "Essential Crewneck T-Shirt Pack",
        category: "Clothes",
        price: 899,
        rating: "4.6",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=80",
        description: "Soft breathable cotton crewnecks tailored for a clean everyday fit."
    },
    {
        id: 12,
        name: "Classic Analog Leather Watch",
        category: "Accessories",
        price: 1999,
        rating: "4.8",
        image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=500&q=80",
        description: "Minimalist brushed dial with genuine leather strap and quartz movement."
    }
];

const CATEGORIES = ["All", "Electronics", "Clothes", "Accessories"];

function Home({ mode = "home", onNavigateShopping, onAddToCart }) {
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("featured");
    const [addedId, setAddedId] = useState(null);

    const filteredProducts = PRODUCTS.filter((product) => {
        const matchesCategory =
            selectedCategory === "All" || product.category === selectedCategory;
        const matchesSearch =
            product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    }).sort((a, b) => {
        if (sortBy === "price-asc") return a.price - b.price;
        if (sortBy === "price-desc") return b.price - a.price;
        if (sortBy === "rating") return parseFloat(b.rating) - parseFloat(a.rating);
        return a.id - b.id;
    });

    const displayedProducts =
        mode === "home" ? filteredProducts.slice(0, 8) : filteredProducts;

    const handleAdd = (product) => {
        onAddToCart(product);
        setAddedId(product.id);
        setTimeout(() => setAddedId(null), 1000);
    };

    return (
        <div className="home-page">
            {mode === "home" ? (
                <section className="hero-banner">
                    <div className="hero-content">
                        <span className="hero-tag">StudentMart Storefront</span>
                        <h1>Shop Smart. Live Better.</h1>
                        <p>
                            Explore curated electronics, everyday apparel, and accessories
                            at student-friendly prices.
                        </p>
                        {onNavigateShopping && (
                            <button
                                className="hero-cta-btn"
                                onClick={onNavigateShopping}
                            >
                                Explore All Products →
                            </button>
                        )}
                    </div>
                </section>
            ) : (
                <section className="shopping-header">
                    <div>
                        <h1>Shopping Catalog</h1>
                        <p>Browse all {PRODUCTS.length} products across Electronics, Clothes &amp; Accessories</p>
                    </div>
                </section>
            )}

            {/* Filter, Sort & Search Bar */}
            <section className="store-controls">
                <div className="category-pills">
                    {CATEGORIES.map((category) => (
                        <button
                            key={category}
                            className={`category-pill ${
                                selectedCategory === category ? "active" : ""
                            }`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <div className="search-sort-group">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search clothes, electronics, accessories..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <select
                        className="sort-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        aria-label="Sort products"
                    >
                        <option value="featured">Sort: Featured</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="rating">Top Rated</option>
                    </select>
                </div>
            </section>

            {/* 4-Column Product Grid */}
            <section className="products-grid">
                {displayedProducts.length === 0 ? (
                    <div className="no-products">
                        <p>No items found matching "{searchQuery}".</p>
                    </div>
                ) : (
                    displayedProducts.map((product) => (
                        <div key={product.id} className="product-card">
                            <div className="product-image-wrap">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    loading="lazy"
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = FALLBACK_IMAGE;
                                    }}
                                />
                                <span className="product-category-tag">
                                    {product.category}
                                </span>
                            </div>

                            <div className="product-info">
                                <div className="product-top-row">
                                    <h3>{product.name}</h3>
                                    <span className="product-rating">★ {product.rating}</span>
                                </div>
                                <p className="product-desc">{product.description}</p>

                                <div className="product-bottom-row">
                                    <span className="product-price">
                                        ₹{product.price.toLocaleString("en-IN")}
                                    </span>
                                    <button
                                        className={`add-cart-btn ${
                                            addedId === product.id ? "added" : ""
                                        }`}
                                        onClick={() => handleAdd(product)}
                                    >
                                        {addedId === product.id ? "✓ Added" : "Add to Cart"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </section>

            {mode === "home" && onNavigateShopping && filteredProducts.length > 8 && (
                <div className="view-all-wrap">
                    <button className="view-all-btn" onClick={onNavigateShopping}>
                        View All {PRODUCTS.length} Products in Shopping →
                    </button>
                </div>
            )}
        </div>
    );
}

export default Home;
