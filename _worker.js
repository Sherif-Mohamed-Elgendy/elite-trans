// Minimal Cloudflare Pages worker solely to serve Google Search Console's
// HTML verification file with HTTP 200 directly (avoiding Pages' .html 308 strip).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/google24608d59e5d73707.html") {
      return new Response("google-site-verification: google24608d59e5d73707.html", {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
