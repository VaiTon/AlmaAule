// Disable server-side rendering for the entire application.
// This way all requests are handled on the client side, and
// we don't risk upsetting any API with rate limiting issues.
export const ssr = false;

// Emit an HTML file for each static route, so GitHub Pages answers them with a 200.
// Dynamic routes opt out and are handled by the 404.html fallback.
export const prerender = true;
