import { useCallback, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { Link } from "react-router-dom";
import Header from "../comon/header";
import Footer from "../comon/footer";
import api from "../utils/axiosConfig";
import GetToken from "../utils/getToken";
import "./css/IntelligenceDashboard.css";

const periods = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["last7", "Last 7 days"],
  ["last30", "Last 30 days"],
  ["this_month", "This month"],
  ["previous_month", "Previous month"],
  ["custom", "Custom range"],
];

const currency = (value) => `₹${Number(value || 0).toLocaleString("en-IN", {
  maximumFractionDigits: 2,
})}`;

const dateLabel = (value) => value
  ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value))
  : "—";

const getBoundedHistory = (messages) => {
  let remaining = 4_000;
  return messages.slice(-6).reverse().reduce((history, message) => {
    if (remaining <= 0) return history;
    const content = message.content.slice(-Math.min(1_000, remaining));
    remaining -= content.length;
    history.push({ role: message.role, content });
    return history;
  }, []).reverse();
};

function TrendChart({ rows, title, valueKey = "revenue" }) {
  const points = useMemo(() => {
    if (!rows?.length) return "";
    const values = rows.map((row) => Number(row[valueKey] || 0));
    const min = Math.min(0, ...values);
    const max = Math.max(1, ...values);
    const spread = max - min || 1;
    return values.map((value, index) => {
      const x = rows.length === 1 ? 50 : (index / (rows.length - 1)) * 100;
      const y = 92 - ((value - min) / spread) * 82;
      return `${x},${y}`;
    }).join(" ");
  }, [rows, valueKey]);

  return (
    <section className="insight-card insight-chart">
      <h2>{title}</h2>
      {rows?.length ? (
        <>
          <svg viewBox="0 0 100 100" role="img" aria-label={`${title} trend chart`}>
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="insight-chart-labels">
            <span>{rows[0]._id}</span>
            <span>{rows[rows.length - 1]._id}</span>
          </div>
        </>
      ) : <p className="insight-muted">No trend data in this period.</p>}
    </section>
  );
}

function IntelligenceDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [period, setPeriod] = useState("last30");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [connection, setConnection] = useState("connecting");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);

  const selectedPeriod = useMemo(() => (
    period === "custom" ? { period, startDate, endDate } : { period }
  ), [period, startDate, endDate]);

  const loadDashboard = useCallback(async () => {
    if (period === "custom" && (!startDate || !endDate)) {
      setDashboard(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/intelligence/dashboard", { params: selectedPeriod });
      setDashboard(response.data.data);
      setUnreadCount(Number(response.data.data.unreadCount || 0));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get("/intelligence/notifications", { params: { page: 1, limit: 10 } });
      setNotifications(response.data.data || []);
      setUnreadCount(Number(response.data.unreadCount || 0));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load notifications.");
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const token = GetToken();
    if (!token) {
      setConnection("offline");
      return undefined;
    }
    const socket = io(new URL(api.defaults.baseURL).origin, {
      auth: { token },
      reconnectionAttempts: 5,
    });
    socket.on("connect", () => setConnection("live"));
    socket.on("disconnect", () => setConnection("offline"));
    socket.on("connect_error", () => setConnection("offline"));
    socket.on("notification:new", (notification) => {
      setNotifications((current) => [notification, ...current.filter((item) => item.id !== notification.id)].slice(0, 10));
      setUnreadCount((count) => count + 1);
      loadDashboard();
    });
    socket.on("notification:unread_count", ({ count }) => setUnreadCount(Number(count) || 0));
    return () => socket.disconnect();
  }, [loadDashboard]);

  const markRead = async (notificationId) => {
    try {
      const response = await api.patch(`/intelligence/notifications/${notificationId}/read`);
      setUnreadCount(Number(response.data.data.unreadCount || 0));
      setNotifications((items) => items.map((item) => (
        item.id === notificationId ? { ...item, readAt: new Date().toISOString() } : item
      )));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update this notification.");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/intelligence/notifications/read-all");
      setUnreadCount(0);
      setNotifications((items) => items.map((item) => ({ ...item, readAt: new Date().toISOString() })));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to mark notifications as read.");
    }
  };

  const askAssistant = async (event) => {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || asking) return;
    const history = getBoundedHistory(messages);
    setMessages((items) => [...items, { role: "user", content: prompt }]);
    setQuestion("");
    setAsking(true);
    try {
      const response = await api.post("/intelligence/ask", { question: prompt, history, ...selectedPeriod });
      setMessages((items) => [...items, { role: "assistant", content: response.data.data.answer }]);
    } catch (requestError) {
      setMessages((items) => [...items, {
        role: "assistant",
        content: requestError.response?.data?.message || "The assistant is unavailable right now.",
      }]);
    } finally {
      setAsking(false);
    }
  };

  const role = dashboard?.role;
  const summary = dashboard?.summary || {};
  const isSeller = role === "seller";
  const isCustomer = role === "user";
  const metrics = isSeller ? [
    ["Revenue", currency(summary.totalRevenue)],
    ["Orders", summary.totalOrders],
    ["Units sold", summary.unitsSold],
    ["Products", summary.totalProducts],
    ["Low stock", summary.lowStockProducts],
    ["Pending orders", summary.pendingOrders],
  ] : [
    ["Spent in period", currency(summary.totalSpent)],
    ["Orders in period", summary.totalOrders],
    ["Pending orders", summary.pendingOrders],
    ["Delivered orders", summary.deliveredOrders],
    ["Wishlist items", summary.wishlistCount],
  ];
  const trend = isSeller ? dashboard?.salesTrend : isCustomer ? dashboard?.monthlySpending : [];
  const products = isSeller ? dashboard?.productPerformance : dashboard?.recommendations;
  const recentOrders = isSeller ? dashboard?.recentOrders : dashboard?.recentPurchases;

  return (
    <>
      <Header />
      <main className="intelligence-page">
        <div className="insight-container">
          <header className="insight-heading">
            <div>
              <p className="insight-eyebrow">SHOPUS LIVE COMMAND CENTER</p>
              <h1>{isSeller ? "Seller insights" : "Your shopping insights"}</h1>
              <p>Personalized metrics, activity and recommendations from your ShopUs account.</p>
            </div>
            <span className={`insight-connection insight-${connection}`} role="status">
              <i /> {connection === "live" ? "Live updates" : connection === "offline" ? "Reconnecting" : "Connecting"}
            </span>
          </header>

          <div className="insight-controls">
            <label>
              Reporting period
              <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                {periods.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
              </select>
            </label>
            {period === "custom" && (
              <>
                <label>From <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
                <label>To <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
              </>
            )}
            <button type="button" className="insight-button" onClick={loadDashboard}>Refresh</button>
            {dashboard?.period && <span className="insight-muted">{dashboard.period.startDate} – {dashboard.period.endDate} ({dashboard.period.timezone})</span>}
          </div>

          {error && <p className="insight-error" role="alert">{error}</p>}
          {loading && !dashboard && <p role="status">Loading dashboard…</p>}
          {!loading && !dashboard && !error && (
            <p>{period === "custom" ? "Select both dates to load a custom report." : "Your dashboard is not available for this account."}</p>
          )}

          {dashboard && (
            <>
              <section className="insight-metrics" aria-label="Key metrics">
                {metrics.map(([label, value]) => (
                  <article className="insight-card insight-metric" key={label}>
                    <span>{label}</span><strong>{value ?? 0}</strong>
                  </article>
                ))}
              </section>

              <div className="insight-columns">
                <TrendChart rows={trend} title={isSeller ? "Sales trend" : "Monthly spending"} valueKey="revenue" />
                <section className="insight-card">
                  <div className="insight-section-heading">
                    <h2>{isSeller ? "Inventory health" : "Shopping insights"}</h2>
                  </div>
                  {isSeller ? (
                    <div className="insight-stock">
                      <span>Healthy <strong>{dashboard.inventory?.healthy || 0}</strong></span>
                      <span>Low (≤ {dashboard.inventory?.threshold || 5}) <strong>{dashboard.inventory?.lowStock || 0}</strong></span>
                      <span>Out of stock <strong>{dashboard.inventory?.outOfStock || 0}</strong></span>
                    </div>
                  ) : (dashboard.insights || []).map((insight) => <p className="insight-list-row" key={insight}>{insight}</p>)}
                  {isSeller && (dashboard.lowStockProducts || []).map((product) => (
                    <p className="insight-list-row" key={product._id}>{product.name} <strong>{product.qty} left</strong></p>
                  ))}
                  {isCustomer && dashboard.latestOrder && (
                    <p className="insight-list-row">Latest order: <strong>{dashboard.latestOrder.orderStatus}</strong> · {currency(dashboard.latestOrder.total)}</p>
                  )}
                  {isCustomer && Object.entries(dashboard.orderStatuses || {}).map(([status, count]) => (
                    <p className="insight-list-row" key={status}>{status.replaceAll("_", " ")} <strong>{count}</strong></p>
                  ))}
                  {isCustomer && <Link to="/userDashboard" className="insight-text-link">Manage your account →</Link>}
                </section>
              </div>

              <div className="insight-columns">
                <section className="insight-card">
                  <h2>{isSeller ? "Your product performance" : "Recommended for you"}</h2>
                  {(products || []).length ? (products || []).map((product) => (
                    <div className="insight-list-row" key={product.productId || product._id}>
                      {isCustomer && product.imgurl && <img className="insight-product-image" src={product.imgurl} alt="" />}
                      <span>{product.name}</span>
                      {isSeller
                        ? <strong>{product.quantitySold} sold · {currency(product.salesAmount)}</strong>
                        : <Link to={`/product-detail/${product.productId}`}>{currency(product.price)} · View</Link>}
                    </div>
                  )) : <p className="insight-muted">{isCustomer ? "Recommendations will appear as you shop." : "No product sales in this period."}</p>}
                </section>

                <section className="insight-card">
                  <h2>Recent orders</h2>
                  {(recentOrders || []).length ? (recentOrders || []).slice(0, 8).map((order) => (
                    <div className="insight-list-row" key={order.orderId}>
                      <span>{dateLabel(order.orderDate)} · {order.orderStatus}</span>
                      <strong>{currency(isSeller ? order.revenue : order.total)}</strong>
                    </div>
                  )) : <p className="insight-muted">No orders in this period.</p>}
                </section>
              </div>

              <div className="insight-columns">
                <section className="insight-card">
                  <div className="insight-section-heading">
                    <h2>Notifications <span className="insight-count">{unreadCount}</span></h2>
                    {unreadCount > 0 && <button type="button" className="insight-link-button" onClick={markAllRead}>Mark all read</button>}
                  </div>
                  {notifications.length ? notifications.map((notification) => (
                    <button
                      type="button"
                      className={`insight-notification ${notification.readAt ? "" : "is-unread"}`}
                      key={notification.id}
                      onClick={() => !notification.readAt && markRead(notification.id)}
                    >
                      <strong>{notification.title}</strong>
                      <span>{notification.message}</span>
                      <small>{dateLabel(notification.createdAt)}</small>
                    </button>
                  )) : <p className="insight-muted">You’re all caught up.</p>}
                </section>

                <section className="insight-card">
                  <h2>Ask your ShopUs assistant</h2>
                  <div className="insight-chat" aria-live="polite">
                    {messages.length ? messages.map((message, index) => (
                      <p className={`insight-chat-message ${message.role}`} key={`${message.role}-${index}`}>
                        <strong>{message.role === "user" ? "You" : "Assistant"}:</strong> {message.content}
                      </p>
                    )) : <p className="insight-muted">Ask about your metrics for the selected period.</p>}
                    {asking && <p className="insight-muted">Preparing an answer from your verified dashboard data…</p>}
                  </div>
                  <form className="insight-ask-form" onSubmit={askAssistant}>
                    <input
                      value={question}
                      onChange={(event) => setQuestion(event.target.value)}
                      maxLength={500}
                      placeholder={isSeller ? "Ask about sales or inventory" : "Ask about your orders or spending"}
                      aria-label="Ask the ShopUs assistant"
                    />
                    <button type="submit" className="insight-button" disabled={asking || !question.trim()}>
                      {asking ? "Thinking…" : "Ask"}
                    </button>
                  </form>
                </section>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default IntelligenceDashboard;
