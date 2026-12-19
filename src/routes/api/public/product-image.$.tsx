import { createFileRoute } from "@tanstack/react-router";
import { downloadProductImage } from "@/lib/store.server";

// Public by design: product photos are shown to every visitor. Only files in the
// product photo store are served, and only by their exact path.
export const Route = createFileRoute("/api/public/product-image/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!/^[A-Za-z0-9_\-/]+\.[A-Za-z0-9]{2,5}$/.test(path) || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const file = await downloadProductImage(path);
        if (!file) return new Response("Not found", { status: 404 });
        return new Response(file, {
          headers: {
            "Content-Type": file.type || "application/octet-stream",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
