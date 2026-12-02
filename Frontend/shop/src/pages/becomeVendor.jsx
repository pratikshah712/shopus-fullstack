import React, { useEffect, useState } from "react";
import Header from "../comon/header";
import Footer from "../comon/footer";
import api from "../utils/axiosConfig";
import { Link } from "react-router-dom";

const statusLabel = (status) => ({
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
}[status] || "Not submitted");

export default function BecomeVendor() {
  const [application, setApplication] = useState(null);
  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadApplication = async () => {
    try {
      const response = await api.get("/users/seller-application");
      setApplication(response.data.data);
      setShopName(response.data.data.application?.shopName || "");
      setAddress(response.data.data.application?.address || "");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to load seller application status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadApplication(); }, []);

  const submitApplication = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post("/users/seller-application", { shopName, address });
      setMessage(response.data.message);
      await loadApplication();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to submit application.");
    } finally {
      setSaving(false);
    }
  };

  const status = application?.application?.status;
  const canApply = !application?.legacyApprovedSeller && !["pending", "approved", "suspended"].includes(status);

  return (
    <>
      <Header />
      <main className="container py-5">
        <h1 className="mb-4">Seller application</h1>
        {loading && <p role="status">Loading application status...</p>}
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {message && <div className="alert alert-success" role="status">{message}</div>}
        {!loading && application && (
          <section className="card">
            <div className="card-body">
              <h2 className="h5">Status: {application.legacyApprovedSeller ? "Approved" : statusLabel(status)}</h2>
              {application.application?.rejectionReason && (
                <p className="alert alert-warning">Reason: {application.application.rejectionReason}</p>
              )}
              {application.application?.suspensionReason && (
                <p className="alert alert-warning">Suspension reason: {application.application.suspensionReason}</p>
              )}
              {application.role === "User" && (
                <p className="text-muted">
                  Seller access is enabled only after Admin approval. Existing Seller accounts without an application remain active.
                </p>
              )}
              {!application.application && !application.legacyApprovedSeller && (
                <p>Submit your shop details for review. Your account role changes only after Admin approval.</p>
              )}
              {canApply && (
                <form onSubmit={submitApplication} className="mt-4">
                  <div className="mb-3">
                    <label className="form-label" htmlFor="shopName">Shop name</label>
                    <input id="shopName" className="form-control" value={shopName} onChange={(event) => setShopName(event.target.value)} maxLength={120} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="shopAddress">Business address</label>
                    <textarea id="shopAddress" className="form-control" value={address} onChange={(event) => setAddress(event.target.value)} maxLength={300} required />
                  </div>
                  <button className="btn btn-primary" type="submit" disabled={saving}>
                    {saving ? "Submitting..." : status === "rejected" ? "Resubmit application" : "Submit application"}
                  </button>
                </form>
              )}
              {application?.application?.status === "approved" && (
                <Link className="btn btn-primary mt-3" to="/ManageProducts">Manage seller products</Link>
              )}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
