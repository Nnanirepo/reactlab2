import { useState, useEffect } from "react";
import { apiRequest } from "../api";
import "../styles/Contact.css";

const CONTACT_API = "/api/contact";

function Contact() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        message: ""
    });
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const [messages, setMessages] = useState([]);

    const loadMessages = async () => {
        try {
            const res = await apiRequest(CONTACT_API);
            if (res.ok) {
                const data = await res.json();
                setMessages(data.messages || []);
            }
        } catch (err) {
            // ignore if server is restarting
        }
    };

    useEffect(() => {
        loadMessages();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitted(false);
        setError("");
        setSending(true);

        try {
            const res = await apiRequest(CONTACT_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form)
            });
            const data = await res.json();

            if (!res.ok) {
                setError(data.message || "Failed to send message");
                return;
            }

            setSubmitted(true);
            setForm({ name: "", email: "", message: "" });
            loadMessages();
        } catch (err) {
            setError("Unable to connect to server");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="contact-page">
            <div className="contact-header">
                <h1>Contact Us</h1>
                <p>Have questions about an order or product? Reach out anytime.</p>
            </div>

            <div className="contact-grid">
                {/* Direct Contact Info Card */}
                <div className="contact-info-card">
                    <h2>Get in Touch</h2>
                    <p className="contact-subtext">
                        Our support team is available Monday to Saturday, 9:00 AM – 6:00 PM IST.
                    </p>

                    <div className="contact-detail-item">
                        <span className="contact-icon" aria-hidden="true">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                <polyline points="22,6 12,13 2,6" />
                            </svg>
                        </span>
                        <div>
                            <label>Email Address</label>
                            <a href="mailto:snsbabn@gmail.com">snsbabn@gmail.com</a>
                        </div>
                    </div>

                    <div className="contact-detail-item">
                        <span className="contact-icon" aria-hidden="true">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                        </span>
                        <div>
                            <label>Phone Number</label>
                            <a href="tel:+919845273109">+91 98452 73109</a>
                        </div>
                    </div>

                    <div className="contact-detail-item">
                        <span className="contact-icon" aria-hidden="true">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                <circle cx="12" cy="10" r="3" />
                            </svg>
                        </span>
                        <div>
                            <label>Store Location</label>
                            <p>StudentMart Hub, Bengaluru, Karnataka</p>
                        </div>
                    </div>
                </div>

                {/* Quick Message Form */}
                <div className="contact-form-card">
                    <h2>Send a Message</h2>

                    {submitted && (
                        <div className="contact-success">
                            ✓ Message saved to MongoDB! You can view it below or in MongoDB Compass.
                        </div>
                    )}

                    {error && (
                        <div style={{ background: "#fef2f2", color: "#991b1b", padding: "12px 14px", borderRadius: "8px", fontSize: "14px", fontWeight: "600", marginBottom: "16px" }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="contact-field">
                            <label>Your Name</label>
                            <input
                                type="text"
                                placeholder="Enter your name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="contact-field">
                            <label>Your Email</label>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </div>

                        <div className="contact-field">
                            <label>Message</label>
                            <textarea
                                placeholder="How can we help you?"
                                rows="4"
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                required
                            />
                        </div>

                        <button type="submit" className="contact-submit-btn" disabled={sending}>
                            {sending ? "Sending..." : "Send Message"}
                        </button>
                    </form>
                </div>
            </div>

            {messages.length > 0 && (
                <div className="contact-form-card" style={{ marginTop: "28px" }}>
                    <h2>Saved Messages ({messages.length})</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "14px" }}>
                        {messages.map((m) => (
                            <div
                                key={m._id}
                                style={{
                                    padding: "14px",
                                    background: "#f8fafc",
                                    border: "1px solid #e2e8f0",
                                    borderRadius: "10px"
                                }}
                            >
                                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#64748b", marginBottom: "6px" }}>
                                    <span><strong>{m.name}</strong> ({m.email})</span>
                                    <span>{new Date(m.createdAt).toLocaleString()}</span>
                                </div>
                                <p style={{ fontSize: "14px", color: "#1e293b" }}>{m.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Contact;
