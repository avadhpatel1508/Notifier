import { env } from "node:process";
import { resolveApiTarget } from "./api-target.mjs";

const upstream = resolveApiTarget(env.VITE_API_BASE_URL);
if (!upstream.origin.startsWith("https://")) {
    throw new Error("Vercel requires an HTTPS URL in VITE_API_BASE_URL.");
}

export const config = {
    redirects: [
        {
            source: "/:path*",
            has: [{ type: "host", value: "notifier-git-main-avadhpatel1508s-projects.vercel.app" }],
            destination: "https://notifier-black.vercel.app/:path*",
            permanent: false,
        },
    ],
    rewrites: [
        { source: "/api/:path*", destination: `${upstream.origin}${upstream.path}/:path*` },
        { source: "/(.*)", destination: "/index.html" },
    ],
    headers: [
        {
            source: "/api/:path*",
            headers: [
                { key: "Cache-Control", value: "no-store" },
                { key: "x-vercel-enable-rewrite-caching", value: "0" },
            ],
        },
    ],
};
