import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const buildId = String(Date.now());

  return {
    plugins: [
      react(),
      {
        name: "emit-version-json",
        apply: "build",
        generateBundle() {
          this.emitFile({
            type: "asset",
            fileName: "version.json",
            source: JSON.stringify({ buildId }),
          });
        },
      },
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          name: "Sauda Book",
          short_name: "Sauda Book",
          description:
            "Textile brokerage management app for orders, dalali, and accounts.",
          theme_color: "#0f766e",
          background_color: "#eef2f7",
          display: "standalone",
          start_url: "/",
          scope: "/",
          icons: [
            { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
            {
              src: "/icon-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          importScripts: ["/firebase-messaging-sw.js"],
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          // Never precache or intercept HTML/JS/CSS so mobile & tablet PWAs always load the latest deployment
          globPatterns: ["**/*.{ico,png,svg}"],
          navigateFallback: null,
          runtimeCaching: [
            {
              urlPattern: ({ request }) =>
                request.destination === "image" || request.destination === "font",
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: "assets-cache",
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
              },
            },
          ],
        },
      }),
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("pdfjs-dist")) {
              return "pdfjs";
            }
            if (id.includes("recharts") || id.includes("d3-")) {
              return "charts";
            }
            if (id.includes("firebase")) {
              return "firebase";
            }
            if (id.includes("posthog-js")) {
              return "analytics-vendor";
            }
            if (id.includes("@tanstack/react-table")) {
              return "table-vendor";
            }
          },
        },
      },
    },
    define: {
      __APP_BUILD_ID__: JSON.stringify(buildId),
      "process.env.API_BASE_URL": JSON.stringify(
        env.API_BASE_URL || "http://localhost:8000/api",
      ),
      "process.env.ENABLE_SUBSCRIPTION_SIMULATOR": JSON.stringify(
        env.ENABLE_SUBSCRIPTION_SIMULATOR || ""
      ),
      "process.env.APP_ENV": JSON.stringify(
        env.APP_ENV || mode || "development"
      ),
      "process.env.POSTHOG_KEY": JSON.stringify(
        env.POSTHOG_KEY || ""
      ),
      "process.env.POSTHOG_HOST": JSON.stringify(
        env.POSTHOG_HOST || "https://us.i.posthog.com"
      ),
      "process.env.FIREBASE_API_KEY": JSON.stringify(env.FIREBASE_API_KEY || ""),
      "process.env.FIREBASE_AUTH_DOMAIN": JSON.stringify(env.FIREBASE_AUTH_DOMAIN || ""),
      "process.env.FIREBASE_PROJECT_ID": JSON.stringify(env.FIREBASE_PROJECT_ID || ""),
      "process.env.FIREBASE_STORAGE_BUCKET": JSON.stringify(env.FIREBASE_STORAGE_BUCKET || ""),
      "process.env.FIREBASE_MESSAGING_SENDER_ID": JSON.stringify(env.FIREBASE_MESSAGING_SENDER_ID || ""),
      "process.env.FIREBASE_APP_ID": JSON.stringify(env.FIREBASE_APP_ID || ""),
      "process.env.FIREBASE_VAPID_KEY": JSON.stringify(env.FIREBASE_VAPID_KEY || ""),
      "process.env.SEASONAL_THEME": JSON.stringify(env.SEASONAL_THEME || ""),
    },
  };
});
