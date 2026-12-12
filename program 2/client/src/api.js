export const API_BASE =
    import.meta.env.VITE_API_URL ||
    (window.location.port === "5002"
        ? ""
        : window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
        ? "http://localhost:5002"
        : "");

// Local browser-storage fallback used only when deployed without a remote API_BASE
function localApiFallback(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const authHeader = options.headers?.Authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

    const getUsers = () => JSON.parse(localStorage.getItem("sm_demo_users") || "[]");
    const saveUsers = (u) => localStorage.setItem("sm_demo_users", JSON.stringify(u));
    const getOrders = () => JSON.parse(localStorage.getItem("sm_demo_orders") || "[]");
    const saveOrders = (o) => localStorage.setItem("sm_demo_orders", JSON.stringify(o));
    const getContacts = () => JSON.parse(localStorage.getItem("sm_demo_contacts") || "[]");
    const saveContacts = (c) => localStorage.setItem("sm_demo_contacts", JSON.stringify(c));

    const makeRes = (status, data) => ({
        ok: status >= 200 && status < 300,
        status,
        json: async () => data
    });

    // 1. REGISTER
    if (path === "/api/auth/register" && method === "POST") {
        const name = (body.name || "").trim();
        const email = (body.email || "").trim().toLowerCase();
        const password = body.password || "";
        if (!name || !email || !password) return makeRes(400, { message: "All fields are required" });
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return makeRes(400, { message: "Please enter a valid email" });
        if (password.length < 6) return makeRes(400, { message: "Password must be at least 6 characters" });

        const users = getUsers();
        if (users.some((u) => u.email === email)) return makeRes(409, { message: "Email already registered" });

        const newUser = {
            _id: "usr_" + Date.now(),
            name,
            email,
            password,
            phone: "",
            department: "",
            year: "",
            address: "",
            createdAt: new Date().toISOString()
        };
        users.push(newUser);
        saveUsers(users);
        return makeRes(201, { message: "Registration successful" });
    }

    // 2. LOGIN
    if (path === "/api/auth/login" && method === "POST") {
        const email = (body.email || "").trim().toLowerCase();
        const password = body.password || "";
        if (!email || !password) return makeRes(400, { message: "Email and password are required" });

        const users = getUsers();
        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) return makeRes(401, { message: "Invalid email or password" });

        return makeRes(200, {
            message: "Login successful",
            token: user._id,
            user: { id: user._id, name: user.name, email: user.email }
        });
    }

    // 3. PROFILE GET / PUT
    if (path === "/api/profile/me") {
        const users = getUsers();
        const idx = users.findIndex((u) => u._id === token);
        if (idx === -1) return makeRes(401, { message: "Please log in to continue" });

        if (method === "GET") {
            const { password, ...safeUser } = users[idx];
            return makeRes(200, { user: safeUser });
        }

        if (method === "PUT") {
            const name = (body.name || "").trim();
            const email = (body.email || "").trim().toLowerCase();
            if (!name) return makeRes(400, { message: "Name is required" });
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return makeRes(400, { message: "Enter a valid email" });
            if (users.some((u, i) => i !== idx && u.email === email)) {
                return makeRes(409, { message: "This email is already registered" });
            }

            users[idx] = {
                ...users[idx],
                name,
                email,
                phone: (body.phone || "").trim(),
                department: (body.department || "").trim(),
                year: (body.year || "").trim(),
                address: (body.address || "").trim()
            };
            saveUsers(users);
            const { password, ...safeUser } = users[idx];
            return makeRes(200, { message: "Profile updated successfully", user: safeUser });
        }
    }

    // 4. CHANGE PASSWORD
    if (path === "/api/profile/change-password" && method === "PUT") {
        const users = getUsers();
        const idx = users.findIndex((u) => u._id === token);
        if (idx === -1) return makeRes(401, { message: "Please log in to continue" });

        if (!body.currentPassword || !body.newPassword) {
            return makeRes(400, { message: "Both password fields are required" });
        }
        if (body.newPassword.length < 6) {
            return makeRes(400, { message: "New password must be at least 6 characters" });
        }
        if (users[idx].password !== body.currentPassword) {
            return makeRes(400, { message: "Current password is incorrect" });
        }
        if (users[idx].password === body.newPassword) {
            return makeRes(400, { message: "Choose a different password" });
        }

        users[idx].password = body.newPassword;
        saveUsers(users);
        return makeRes(200, { message: "Password changed successfully. Please log in again." });
    }

    // 5. ORDERS
    if (path === "/api/orders") {
        const users = getUsers();
        const user = users.find((u) => u._id === token);
        if (!user) return makeRes(401, { message: "Please log in to continue" });

        if (method === "POST") {
            const items = Array.isArray(body.items) ? body.items : [];
            if (items.length === 0) return makeRes(400, { message: "Your cart is empty" });

            const totalAmount = items.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0);
            const order = {
                _id: "ord_" + Date.now(),
                userId: user._id,
                items,
                totalAmount,
                status: "Placed",
                createdAt: new Date().toISOString()
            };
            const orders = getOrders();
            orders.unshift(order);
            saveOrders(orders);
            return makeRes(201, { message: "Order placed successfully!", order });
        }

        if (method === "GET") {
            const orders = getOrders().filter((o) => o.userId === user._id);
            return makeRes(200, { orders });
        }
    }

    // 6. CONTACT
    if (path === "/api/contact") {
        if (method === "POST") {
            const { name, email, message } = body;
            if (!name || !email || !message) return makeRes(400, { message: "All fields are required" });
            const saved = {
                _id: "msg_" + Date.now(),
                name: name.trim(),
                email: email.trim().toLowerCase(),
                message: message.trim(),
                createdAt: new Date().toISOString()
            };
            const contacts = getContacts();
            contacts.unshift(saved);
            saveContacts(contacts);
            return makeRes(201, { message: "Message saved successfully!", data: saved });
        }

        if (method === "GET") {
            return makeRes(200, { messages: getContacts() });
        }
    }

    return makeRes(404, { message: "API endpoint not found" });
}

export async function apiRequest(path, options = {}) {
    const hasBackend =
        Boolean(import.meta.env.VITE_API_URL) ||
        window.location.port === "5002" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1";

    if (!hasBackend) {
        return localApiFallback(path, options);
    }

    return fetch(`${API_BASE}${path}`, options);
}
