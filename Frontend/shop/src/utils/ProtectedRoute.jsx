import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import cookie from "js-cookie";
import GetToken from "./getToken";
import api from "./axiosConfig";
import { resolveSessionAccess } from "./authSession";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();
  const token = GetToken();
  const allowedRoleKey = allowedRoles.map((role) => String(role || "").trim().toLowerCase()).sort().join("|");
  const [session, setSession] = useState({ status: token ? "checking" : "anonymous", role: null });

  useEffect(() => {
    let active = true;
    if (!token) {
      setSession({ status: "anonymous", role: null });
      return () => { active = false; };
    }

    setSession({ status: "checking", role: null });
    api.get("/users/profile")
      .then((response) => {
        const role = response.data?.data?.role;
        if (active) {
          if (role) cookie.set("role", role, { expires: 1, path: "/" });
          else cookie.remove("role", { path: "/" });
          setSession({
            status: resolveSessionAccess(response.status, role, allowedRoleKey ? allowedRoleKey.split("|") : []),
            role,
          });
        }
      })
      .catch((error) => {
        if (active) {
          cookie.remove("role", { path: "/" });
          setSession({
            status: resolveSessionAccess(error.response?.status, null, allowedRoleKey ? allowedRoleKey.split("|") : []),
            role: null,
          });
        }
      });

    return () => { active = false; };
  }, [token, allowedRoleKey]);

  if (session.status === "checking") {
    return <div role="status" aria-live="polite">Checking your session...</div>;
  }
  if (session.status === "anonymous") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (session.status !== "authenticated") {
    return <Navigate to="/" replace />;
  }
  return children;
}
