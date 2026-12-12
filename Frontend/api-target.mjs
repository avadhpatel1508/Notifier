export function resolveApiTarget(value) {
  const url = new URL(value?.trim())
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("VITE_API_BASE_URL must be an HTTP(S) API URL without credentials, a query, or a fragment.")
  }

  return {
    origin: url.origin,
    path: url.pathname.replace(/\/+$/, "") || "/api",
  }
}
