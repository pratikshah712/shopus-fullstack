const normalizeRole = (role) => String(role || "").trim().toLowerCase();

export const resolveSessionAccess = (httpStatus, serverRole, allowedRoles = []) => {
  if (httpStatus === 401) return "anonymous";
  if (httpStatus !== 200) return "forbidden";

  const role = normalizeRole(serverRole);
  const allowed = allowedRoles.map(normalizeRole);
  if (!role || (allowed.length > 0 && !allowed.includes(role))) return "forbidden";
  return "authenticated";
};
