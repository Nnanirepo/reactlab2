import { useEffect, useState } from "react";
import { API_BASE } from "../api";
import "../styles/OrderHistory.css";

function OrderHistory({ onShopNow, onLogout }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            const token = localStorage.getItem("token");
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`${API_BASE}/api/orders`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                const data = await res.json();

                if (res.status === 401) {
                    onLogout();
                    return;
                }

                if (!res.ok) {
                    throw new Error(data.message || "Failed to load orders");
                }

                setOrders(data.orders || []);
            } catch (err) {
                setError(err.message || "Unable to load order history");
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [onLogout]);

    return (
        <div className="orders-page">
            <div className="orders-header">
                <div>
                    <h1>Order History</h1>
                    <p>View all items you have ordered from StudentMart</p>
                </div>
                <button className="orders-shop-btn" onClick={onShopNow}>
                    Continue Shopping
                </button>
            </div>

            {loading ? (
                <div className="orders-empty-card">
                    <p>Loading your orders...</p>
                </div>
            ) : error ? (
                <div className="orders-empty-card">
                    <p className="orders-error">{error}</p>
                </div>
            ) : orders.length === 0 ? (
                <div className="orders-empty-card">
                    <h2>No orders yet</h2>
                    <p>When you place an order, it will appear here with all item details.</p>
                    <button className="orders-shop-btn" onClick={onShopNow}>
                        Browse Products
                    </button>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order._id} className="order-card">
                            <div className="order-card-header">
                                <div className="order-meta">
                                    <span className="order-id">
                                        Order #{order._id.slice(-8).toUpperCase()}
                                    </span>
                                    <span className="order-date">
                                        {new Date(order.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <div className="order-summary-right">
                                    <span className="order-status">{order.status}</span>
                                    <span className="order-total">
                                        ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                    </span>
                                </div>
                            </div>

                            <div className="order-items-list">
                                {order.items.map((item, idx) => (
                                    <div key={`${order._id}-${idx}`} className="order-item-row">
                                        {item.image && (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="order-item-img"
                                            />
                                        )}
                                        <div className="order-item-info">
                                            <h4>{item.name}</h4>
                                            <span>
                                                {item.category ? `${item.category} • ` : ""}
                                                Qty: {item.qty} × ₹{Number(item.price).toLocaleString("en-IN")}
                                            </span>
                                        </div>
                                        <div className="order-item-subtotal">
                                            ₹{(item.price * item.qty).toLocaleString("en-IN")}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default OrderHistory;
