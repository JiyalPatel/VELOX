import { resolveShortLink, recordClickAsync } from '../services/redirect.service.js';

function renderErrorPage(status, title, message) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} — VELOX</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #F3EEE3; color: #111111; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 440px; width: 100%; border: 1px solid rgba(17,17,17,0.15); background: #FAF7F0; border-radius: 16px; padding: 32px; }
    .badge { display: inline-block; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #D9541E; margin-bottom: 12px; }
    h1 { font-size: 24px; margin: 0 0 10px; }
    p { font-size: 15px; line-height: 1.5; color: rgba(17,17,17,0.75); margin: 0 0 24px; }
    a { display: inline-block; background: #D9541E; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 8px; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">VELOX &middot; ${status}</span>
    <h1>${title}</h1>
    <p>${message}</p>
    <a href="${(process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '')}">Go to VELOX</a>
  </main>
</body>
</html>`;
}

export async function handleRedirect(req, res, next) {
  try {
    const { shortCode } = req.params;
    const result = await resolveShortLink(shortCode);

    if (!result.ok) {
      if (req.headers.accept && req.headers.accept.includes('application/json')) {
        return res.status(result.status).json({
          status: 'error',
          reason: result.reason,
          message: result.message,
        });
      }

      const titles = {
        not_found: 'Link not found',
        disabled: 'Link disabled',
        expired: 'Link expired',
        invalid_destination: 'Invalid link',
      };

      return res
        .status(result.status)
        .type('html')
        .send(renderErrorPage(result.status, titles[result.reason] || 'Unavailable', result.message));
    }

    recordClickAsync(result.link._id, req.headers);
    return res.redirect(302, result.destinationUrl);
  } catch (error) {
    return next(error);
  }
}
