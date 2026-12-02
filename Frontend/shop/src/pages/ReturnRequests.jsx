import { useEffect, useState } from "react";
import Header from "../comon/header";
import Footer from "../comon/footer";
import api from "../utils/axiosConfig";

export default function ReturnRequests() {
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState({});
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [kind, setKind] = useState("refund");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setError("");
    try {
      const [eligible, mine] = await Promise.all([
        api.get("/user/Orders/returns/eligible-orders"),
        api.get("/user/Orders/returns"),
      ]);
      setEligibleOrders(eligible.data.data || []);
      setRequests(mine.data.data || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load return requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!selected.orderId || !selected.productId) return;
    setError("");
    setMessage("");
    try {
      const response = await api.post("/user/Orders/returns", {
        ...selected,
        quantity: Number(selected.quantity),
        kind,
        reason,
        description,
      });
      setMessage(response.data.message);
      setReason("");
      setDescription("");
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit request.");
    }
  };

  const cancel = async (requestId) => {
    try {
      await api.patch(`/user/Orders/returns/${requestId}/cancel`);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to cancel request.");
    }
  };

  return (
    <>
      <Header />
      <main className="container py-5">
        <h1>Returns and refunds</h1>
        <p>Requests are available for seven days after delivery. COD refunds and physical returns require manual processing.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {message && <div className="alert alert-success" role="status">{message}</div>}
        {loading ? <p role="status">Loading...</p> : (
          <>
            <section className="card mb-4">
              <div className="card-body">
                <h2 className="h5">Submit a request</h2>
                <form onSubmit={submit}>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="returnItem">Delivered order item</label>
                    <select id="returnItem" className="form-select" value={`${selected.orderId || ""}:${selected.productId || ""}`} onChange={(event) => {
                      const [orderId, productId] = event.target.value.split(":");
                      const order = eligibleOrders.find((entry) => String(entry.orderId) === orderId);
                      const item = order?.items.find((entry) => String(entry.productId) === productId);
                      setSelected({ orderId, productId, quantity: item?.remainingQuantity || 1, maxQuantity: item?.remainingQuantity || 1 });
                    }} required>
                      <option value="">Select an eligible item</option>
                      {eligibleOrders.flatMap((order) => order.items.map((item) => (
                        <option key={`${order.orderId}:${item.productId}`} value={`${order.orderId}:${item.productId}`}>
                          Order {String(order.orderId).slice(-8)} · {item.name} · up to {item.remainingQuantity}
                        </option>
                      )))}
                    </select>
                  </div>
                  <div className="row">
                    <div className="col-md-3 mb-3">
                      <label className="form-label" htmlFor="requestKind">Request type</label>
                      <select id="requestKind" className="form-select" value={kind} onChange={(event) => setKind(event.target.value)}>
                        <option value="refund">Refund</option>
                        <option value="return">Physical return</option>
                      </select>
                    </div>
                    <div className="col-md-3 mb-3">
                      <label className="form-label" htmlFor="requestQuantity">Quantity</label>
                      <input id="requestQuantity" className="form-control" type="number" min="1" max={selected.maxQuantity || 1} value={selected.quantity || 1} onChange={(event) => setSelected((current) => ({ ...current, quantity: Number(event.target.value) }))} />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label" htmlFor="requestReason">Reason</label>
                      <input id="requestReason" className="form-control" maxLength="500" value={reason} onChange={(event) => setReason(event.target.value)} required />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="requestDescription">Description (optional)</label>
                    <textarea id="requestDescription" className="form-control" maxLength="2000" value={description} onChange={(event) => setDescription(event.target.value)} />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={!eligibleOrders.length}>Submit request</button>
                </form>
              </div>
            </section>
            <h2 className="h4">Your requests</h2>
            {requests.map((request) => (
              <article className="card mb-3" key={request._id}>
                <div className="card-body d-flex justify-content-between align-items-start">
                  <div>
                    <strong>{request.kind} · {request.productName}</strong>
                    <div>Qty {request.quantity} · ₹{request.amount} · {request.status.replaceAll("_", " ")}</div>
                    <div>{request.reason}</div>
                    {request.decisionReason && <div>Admin note: {request.decisionReason}</div>}
                  </div>
                  {request.status === "pending" && <button className="btn btn-outline-danger" onClick={() => cancel(request._id)}>Cancel request</button>}
                </div>
              </article>
            ))}
            {!requests.length && <p>No refund or return requests yet.</p>}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
