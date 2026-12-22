import { getAuthToken } from "@/lib/auth-client";

export const API_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

export async function request(path, options = {}) {
  const { token, body, headers, ...rest } = options;

  const isFormData = body instanceof FormData;

  const res = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...rest,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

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

// Feature endpoints will be added here as each part of Life Drop is built.
