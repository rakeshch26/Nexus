import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const mockApplications = [
  {
    id: "wikipedia",
    name: "Wikipedia",
    glyph: "◉",
    description: "Free collaborative encyclopedia with millions of articles across hundreds of languages.",
    owner: "Knowledge · Web",
    environments: {
      development: { status: "healthy", version: "v1.41.0-dev", url: "en.m.wikipedia.org/wiki/Main_Page", region: "local", deployedAt: "18m ago", uptime: "—" },
      stage:       { status: "healthy", version: "v1.40.3", url: "en.m.wikipedia.org/wiki/Main_Page", region: "us-central1", deployedAt: "2h ago", uptime: "99.96%" },
      production:  { status: "healthy", version: "v1.40.2", url: "en.m.wikipedia.org/wiki/Main_Page", region: "global edge", deployedAt: "1d ago", uptime: "99.99%" },
    },
  },
  {
    id: "maps",
    name: "Maps Service",
    glyph: "◈",
    description: "Geolocation, routing and tile service powering location features across all products.",
    owner: "Geo · Platform",
    environments: {
      development: { status: "deploying", version: "v4.2.0-next", url: "maps.google.com/maps?q=new+york&output=embed", region: "local", deployedAt: "now", uptime: "—" },
      stage:       { status: "degraded", version: "v4.1.6", url: "maps.google.com/maps?q=london&output=embed", region: "us-east1", deployedAt: "4h ago", uptime: "98.70%" },
      production:  { status: "healthy", version: "v4.1.5", url: "maps.google.com/maps?q=san+francisco&output=embed", region: "global edge", deployedAt: "6h ago", uptime: "99.97%" },
    },
  },
  {
    id: "media",
    name: "Media Player",
    glyph: "▶",
    description: "Video streaming and playback service with adaptive bitrate and DRM support.",
    owner: "Media · Streaming",
    environments: {
      development: { status: "healthy", version: "v2.8.0-dev", url: "www.youtube.com/embed/jNQXAC9IVRw", region: "local", deployedAt: "35m ago", uptime: "—" },
      stage:       { status: "healthy", version: "v2.7.11", url: "www.youtube.com/embed/jNQXAC9IVRw", region: "eu-west1", deployedAt: "3h ago", uptime: "99.98%" },
      production:  { status: "healthy", version: "v2.7.10", url: "www.youtube.com/embed/jNQXAC9IVRw", region: "multi-region", deployedAt: "2d ago", uptime: "100.0%" },
    },
  },
  {
    id: "placeholder",
    name: "Status Page",
    glyph: "✦",
    description: "Public-facing system status and incident communication portal for all services.",
    owner: "Ops · Reliability",
    environments: {
      development: { status: "healthy", version: "v1.0.0-rc1", url: "example.com", region: "local", deployedAt: "50m ago", uptime: "—" },
      stage:       { status: "healthy", version: "v0.9.4", url: "example.com", region: "us-east-1", deployedAt: "5h ago", uptime: "99.93%" },
      production:  { status: "healthy", version: "v0.9.3", url: "example.com", region: "global edge", deployedAt: "3d ago", uptime: "99.99%" },
    },
  },
];

// TODO: when your real API is ready, remove the mockApiPlugin and add:
// server: { proxy: { "/api": "https://your-real-api.com" } }
function mockApiPlugin() {
  return {
    name: "mock-api",
    configureServer(server) {
      server.middlewares.use("/api/applications", (_req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(mockApplications));
      });
    },
  };
}

// Proxies /jira-proxy/* → https://<X-Jira-Domain>/* server-side, bypassing CORS.
function jiraProxyPlugin() {
  return {
    name: "jira-proxy",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/jira-proxy/")) {
          next();
          return;
        }

        const domain = req.headers["x-jira-domain"];
        if (!domain) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ errorMessages: ["Missing X-Jira-Domain header"] }));
          return;
        }

        const jiraPath = req.url.replace("/jira-proxy", "");
        const jiraUrl = `https://${domain}${jiraPath}`;

        // Keep body as Buffer so binary multipart uploads are not corrupted.
        const rawBody = await new Promise((resolve) => {
          const chunks = [];
          req.on("data", (chunk) => chunks.push(chunk));
          req.on("end", () => resolve(Buffer.concat(chunks)));
        });

        // Forward the original Content-Type (preserves multipart boundary).
        // X-Atlassian-Token is required by Jira's attachment endpoint.
        const forwardHeaders = {
          Authorization: req.headers["authorization"] ?? "",
          Accept: "application/json",
          ...(req.headers["content-type"] && { "Content-Type": req.headers["content-type"] }),
          ...(req.headers["x-atlassian-token"] && { "X-Atlassian-Token": req.headers["x-atlassian-token"] }),
        };

        try {
          const upstream = await fetch(jiraUrl, {
            method: req.method,
            headers: forwardHeaders,
            body: rawBody.length > 0 ? rawBody : undefined,
          });

          const text = await upstream.text();
          res.writeHead(upstream.status, { "Content-Type": "application/json" });
          res.end(text);
        } catch (err) {
          res.writeHead(502, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ errorMessages: [`Proxy error: ${err.message}`] }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mockApiPlugin(), jiraProxyPlugin()],
});
