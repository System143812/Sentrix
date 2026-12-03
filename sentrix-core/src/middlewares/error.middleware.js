export function get404Html() {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Sentrix | Page Not Found</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
      :root {
        --ink: #172033;
        --line: #d9e1ee;
        --mist: #f5f7fb;
        --ocean: #0f766e;
        --slate-500: #64748b;
        --slate-700: #334155;
        --slate-900: #0f172a;
        --white: #ffffff;
        --font-ui: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      * { box-sizing: border-box; }
      body {
        font-family: var(--font-ui);
        display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0;
        background: var(--mist); color: var(--ink); text-align: center;
        padding: 24px;
        -webkit-font-smoothing: antialiased;
      }
      .wrapper {
        display: flex; flex-direction: column; align-items: center; gap: 1.5rem;
        max-width: 400px; width: 100%;
      }
      .card {
        background: var(--white); padding: 3rem 2.5rem; border: 1px solid var(--line);
        box-shadow: 0 20px 40px -12px rgba(15, 23, 42, 0.08);
        width: 100%; border-radius: 1rem;
        animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(16px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .error-code {
        font-size: 3.5rem; font-weight: 800; color: var(--ocean);
        letter-spacing: -0.03em; margin: 0 0 0.5rem 0; line-height: 1;
      }
      h1 { font-size: 1.25rem; margin: 0 0 0.625rem 0; font-weight: 700; letter-spacing: -0.01em; color: var(--slate-900); }
      p { font-size: 0.9375rem; color: var(--slate-500); line-height: 1.6; margin: 0; }
      .card-footer-link {
        display: inline-flex; align-items: center; gap: 0.5rem;
        font-size: 0.875rem; font-weight: 600; color: var(--slate-700);
        text-decoration: none; transition: color 160ms ease;
        margin-top: 1.5rem;
      }
      .card-footer-link span {
        display: inline-block;
        transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
      }
      .card-footer-link:hover { color: var(--ocean); }
      .card-footer-link:hover span { transform: translateX(-4px); }
    </style>
  </head>
  <body>
    <div class="wrapper">
      <div class="card">
        <div class="error-code">404</div>
        <h1>Page not found</h1>
        <p>The page or resource you are looking for does not exist or has been moved on this Sentrix node.</p>
        <div>
          <a href="/" class="card-footer-link"><span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg></span> Go back to Dashboard</a>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

export function notFound(req, res, next) {
  if (req.accepts("html") || !req.path.startsWith("/api")) {
    return res.status(404).send(get404Html());
  }
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
}
