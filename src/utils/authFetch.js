import { API_BASE } from "../config/api";

export async function authFetch(path, options = {}) {
  const token = localStorage.getItem("token");

  const url = `${API_BASE}${path}`;

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
    },
  });

  // Handle unauthorized
  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const contentType = res.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
      const data = await res.json();

      throw new Error(
        data.message ||
        data.error ||
        `Request failed (${res.status})`
      );
    }

    const text = await res.text();

    if (text.trim().startsWith("<")) {
      throw new Error(
        `Server returned ${res.status}: Endpoint might be missing or incorrect.`
      );
    }

    throw new Error(text || `Request failed (${res.status})`);
  }

  const data = await res.json();

  return data;
}
