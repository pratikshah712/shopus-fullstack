import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../comon/header";
import Footer from "../comon/footer";
import api from "../utils/axiosConfig";
import GetToken from "../utils/getToken";

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [message, setMessage] = useState(token ? "Verifying your email..." : "");
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const isAuthenticated = Boolean(GetToken());
  const [emailStatus, setEmailStatus] = useState("unknown");

  useEffect(() => {
    let active = true;
    if (token) {
      api.post("/auth/verify-email", { token })
        .then((response) => {
          if (active) {
            setMessage(response.data.message);
            setVerified(true);
          }
        })
        .catch((requestError) => {
          if (active) setError(requestError.response?.data?.message || "This verification link could not be used.");
        });
    } else if (isAuthenticated) {
      api.get("/users/profile")
        .then((response) => {
          if (active) {
            const isVerified = response.data?.data?.emailVerified !== false;
            setEmailStatus(isVerified ? "verified" : "unverified");
            setVerified(isVerified);
          }
        })
        .catch((requestError) => {
          if (active) setError(requestError.response?.data?.message || "Unable to check email verification status.");
        });
    }
    return () => { active = false; };
  }, [token]);

  const resend = async () => {
    setResending(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post("/users/email-verification/resend");
      setMessage(response.data.message);
      if (response.data.developmentVerificationUrl) {
        setMessage(`Development verification link: ${response.data.developmentVerificationUrl}`);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to request a verification email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <Header />
      <main className="container py-5">
        <div className="card mx-auto" style={{ maxWidth: 640 }}>
          <div className="card-body">
            <h1 className="h3">Email verification</h1>
            {emailStatus === "verified" && <p className="alert alert-success">Your email address is verified.</p>}
            {emailStatus === "unverified" && <p className="alert alert-warning">Your email address is not verified.</p>}
            {message && <p className="alert alert-success" role="status">{message}</p>}
            {error && <p className="alert alert-danger" role="alert">{error}</p>}
            {verified ? (
              <Link className="btn btn-primary" to="/login">Continue to sign in</Link>
            ) : (
              <>
                <p>Verify the email address on your account before checkout or applying to sell.</p>
                {isAuthenticated
                  ? <button className="btn btn-primary" type="button" onClick={resend} disabled={resending}>{resending ? "Sending..." : "Resend verification email"}</button>
                  : <Link className="btn btn-primary" to="/login">Sign in to resend</Link>}
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
