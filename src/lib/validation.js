export const requireFields = (fields) => {
  for (const [label, value] of Object.entries(fields)) {
    if (!String(value ?? "").trim()) {
      return `${label} is required`;
    }
  }
  return null;
};

export const validateEmail = (email = "") =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());

export const validatePassword = (password = "") => {
  if (String(password).length < 6) {
    return "Password must be at least 6 characters";
  }
  return null;
};
