import { getAuthToken } from "@/lib/auth-client";

export const API_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

export async function request(path, options = {}) {
  const { token, body, headers, ...rest } = options;

  const isFormData = body instanceof FormData;

  let res;

  try {
    res = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      ...rest,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(isFormData ? {} : { "Content-Type": "application/json" }),
        ...headers,
      },
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      `Could not connect to the Life Drop server at ${API_URL}. Please make sure the server is running and try again.`
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

// Private requests attach the short-lived Better Auth JWT.
export async function authRequest(path, options = {}) {
  const token = await getAuthToken();
  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  return request(path, { ...options, token });
}

export function queryString(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "All") {
      query.set(key, value);
    }
  });

  const text = query.toString();
  return text ? `?${text}` : "";
}

// ---------- Public ----------

export const getPublicDonationRequests = () =>
  request("/api/donation-requests");

export const searchDonors = (params = {}) =>
  request(`/api/donors/search${queryString(params)}`);

export const sendContactMessage = (body) =>
  request("/api/contact", { method: "POST", body });

export const askChatbot = (message) =>
  request("/api/chatbot", { method: "POST", body: { message } });

export const uploadImage = (image) =>
  request("/api/uploads", { method: "POST", body: { image } });

export const getServerMeta = () => request("/api/meta");

// ---------- Donation requests ----------

export const getDonationRequest = (id) =>
  authRequest(`/api/donation-requests/${id}`);

export const createDonationRequest = (body) =>
  authRequest("/api/donation-requests", { method: "POST", body });

export const updateDonationRequest = (id, body) =>
  authRequest(`/api/donation-requests/${id}`, { method: "PATCH", body });

export const deleteDonationRequest = (id) =>
  authRequest(`/api/donation-requests/${id}`, { method: "DELETE" });

export const donateToRequest = (id) =>
  authRequest(`/api/donation-requests/${id}/donate`, { method: "POST" });

export const updateDonationStatus = (id, status) =>
  authRequest(`/api/donation-requests/${id}/status`, {
    method: "PATCH",
    body: { status },
  });

export const getMyDonationRequests = (params = {}) =>
  authRequest(`/api/my-donation-requests${queryString(params)}`);

export const getAllDonationRequests = (params = {}) =>
  authRequest(`/api/all-donation-requests${queryString(params)}`);

export const getDashboardOverview = () =>
  authRequest("/api/dashboard/overview");

// ---------- Profile ----------

export const getProfile = () => authRequest("/api/profile");

export const updateProfile = (body) =>
  authRequest("/api/profile", { method: "PATCH", body });

// ---------- Admin users ----------

export const getAdminUsers = (params = {}) =>
  authRequest(`/api/admin/users${queryString(params)}`);

export const setUserStatus = (id, status) =>
  authRequest(`/api/admin/users/${id}/status`, {
    method: "PATCH",
    body: { status },
  });

export const setUserRole = (id, role) =>
  authRequest(`/api/admin/users/${id}/role`, {
    method: "PATCH",
    body: { role },
  });

// ---------- Funding ----------

export const getFunds = () => authRequest("/api/funds");

export const giveFund = (amount) =>
  authRequest("/api/funds", { method: "POST", body: { amount } });

export const createPaymentCheckout = (amount) =>
  authRequest("/api/payments/checkout", {
    method: "POST",
    body: { amount },
  });

export const verifyStripePayment = (sessionId) =>
  authRequest(
    `/api/payments/verify?session_id=${encodeURIComponent(sessionId)}`
  );
