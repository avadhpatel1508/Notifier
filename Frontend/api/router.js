import { env } from "node:process";
import { Buffer } from "node:buffer";
import { resolveApiTarget } from "../api-target.mjs";

const getPath = /^(?:auth\/getMe|dashboard|notification(?:\/[a-f\d]{24})?)$/i;
const postPath = /^(?:auth\/(?:login|logout|register)|notification\/(?:create(?:\/sync)?|bulk|[a-f\d]{24}\/cancel))$/i;

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    const { __notifier_path: path, ...query } = req.query;
    const validPath = req.method === "GET" ? getPath : req.method === "POST" ? postPath : null;
    if (typeof path !== "string" || !validPath?.test(path)) {
        return res.status(404).json({ message: "API route not found." });
    }

    if (req.method === "POST" && req.headers.origin && req.headers.origin !== `https://${req.headers.host}`) {
        return res.status(403).json({ message: "Request origin not allowed." });
    }

    try {
        const upstream = resolveApiTarget(env.VITE_API_BASE_URL);
        if (!upstream.origin.startsWith("https://")) throw new Error("HTTPS upstream required");
        const url = new URL(`${upstream.origin}${upstream.path}/${path}`);
        for (const [key, value] of Object.entries(query)) {
            for (const item of [].concat(value)) url.searchParams.append(key, item);
        }

        const headers = { Accept: "application/json" };
        const cookie = req.headers.cookie?.split(";").map((part) => part.trim()).find((part) => part.startsWith("token="));
        if (cookie) headers.Cookie = cookie;
        if (req.headers.origin) headers.Origin = req.headers.origin;
        let body;
        if (req.method === "POST" && req.body != null) {
            body = typeof req.body === "string" || Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body);
            headers["Content-Type"] = "application/json";
        }

        const response = await fetch(url, {
            method: req.method, headers, body, redirect: "error", signal: AbortSignal.timeout(12000),
        });
        const tokens = response.headers.getSetCookie()
            .filter((value) => value.startsWith("token="))
            .map((value) => /;\s*secure(?:;|$)/i.test(value) ? value : value + "; Secure");
        if (tokens.length) res.setHeader("Set-Cookie", tokens);
        if (response.status === 204) return res.status(204).end();

        res.setHeader("Content-Type", response.headers.get("content-type") || "application/json");
        return res.status(response.status).send(await response.text());
    } catch {
        return res.status(502).json({ message: "The Notifier API is temporarily unavailable." });
    }
}
