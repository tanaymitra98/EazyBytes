import backend from "~backend/client";

// Returns a backend client that includes the admin password header if present.
// Store the admin password in localStorage under "admin_password" to enable authenticated admin calls.
export function useBackend() {
  const password = typeof window !== "undefined" ? localStorage.getItem("admin_password") : null;
  if (!password) return backend;
  return backend.with({
    headers: {
      "X-Admin-Password": password,
    },
  });
}
