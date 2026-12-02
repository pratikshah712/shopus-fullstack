import { useEffect, useState } from "react";
import Header from "../comon/header";
import Footer from "../comon/footer";
import api from "../utils/axiosConfig";

export default function SellerReturnRequests() {
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/user/Orders/seller/return-requests")
            .then((response) => setRequests(response.data.data || []))
            .catch((requestError) => setError(requestError.response?.data?.message || "Unable to load seller requests."));
    }, []);

    return (
        <>
            <Header />
            <main className="container py-5">
                <h1>Customer return and refund requests</h1>
                <p className="text-muted">Read-only view for requests related to your products. Only Admin can decide or process refunds.</p>
                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {requests.map((request) => (
                    <article className="card mb-3" key={request._id}>
                        <div className="card-body">
                            <h2 className="h5">{request.productName} · {request.kind} · {request.status.replaceAll("_", " ")}</h2>
                            <p>Order {request.orderId} · Quantity {request.quantity} · Reason: {request.reason}</p>
                            {request.description && <p>{request.description}</p>}
                        </div>
                    </article>
                ))}
                {!requests.length && !error && <p>No requests for your products.</p>}
            </main>
            <Footer />
        </>
    );
}
