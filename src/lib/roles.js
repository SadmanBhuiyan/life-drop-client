export const roleLabel = (role) => {
  if (role === "admin") return "Admin";
  if (role === "volunteer") return "Volunteer";
  return "Donor";
};

// Only allow internal paths as post-login destinations. This blocks open
// redirects (https://..., //evil.com) and loops back into the auth pages.
export const safeNextPath = (value) => {
  if (!value || typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.startsWith("/login") || value.startsWith("/register")) return null;
  return value;
};
