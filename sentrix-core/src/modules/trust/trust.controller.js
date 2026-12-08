import { getRootCAMetadata } from "../../lib/cert-manager.js";
import { networkIdentity } from "../../lib/network-identity.js";

export async function getMetadata(req, res, next) {
  try {
    const metadata = await getRootCAMetadata();
    res.json({
      success: true,
      data: {
        subject: metadata.subject,
        issuer: metadata.issuer,
        validFrom: metadata.validFrom,
        validTo: metadata.validTo,
        fingerprintSha256: metadata.fingerprintSha256,
        serialNumber: metadata.serialNumber,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function downloadCA(req, res, next) {
  try {
    const metadata = await getRootCAMetadata();
    res.setHeader("Content-Type", "application/x-x509-ca-cert");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="sentrix-root-ca.crt"',
    );
    res.send(metadata.rawCert);
  } catch (error) {
    next(error);
  }
}

export async function getTrustPage(req, res, next) {
  try {
    const metadata = await getRootCAMetadata();
    const serverIp = networkIdentity.getCurrentIp();
    const serverPort = process.env.PORT || 4000;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sentrix Trust Center — Secure LAN Access</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --ink: #172033;
      --line: #d9e1ee;
      --mist: #f5f7fb;
      --ocean: #0f766e;
      --slate-50: #f8fafc;
      --slate-100: #f1f5f9;
      --slate-200: #e2e8f0;
      --slate-300: #cbd5e1;
      --slate-400: #94a3b8;
      --slate-500: #64748b;
      --slate-600: #475569;
      --slate-700: #334155;
      --slate-800: #1e293b;
      --slate-900: #0f172a;
      --slate-950: #020617;
      --white: #ffffff;
      --bg: #f8fafc;
      --text: var(--ink);
      --text-muted: var(--slate-500);
      --text-faint: var(--slate-400);
      --border: var(--line);
      --border-hover: var(--slate-300);
      --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
      --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
      --radius-md: 0.375rem;
      --radius-lg: 0.5rem;
      --radius-md: 0.5rem;
      --font-ui: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: var(--font-ui);
      background: var(--bg);
      color: var(--ink);
      line-height: 1.6;
      display: flex;
      flex-direction: column;
    }

    .page-reveal {
      flex: 1;
      width: 100%;
      max-width: 960px;
      margin: 0 auto;
      padding: clamp(2rem, 5vw, 4rem) clamp(1rem, 4vw, 2rem);
      display: flex;
      flex-direction: column;
    }

    /* Header */
    .mobile-select-wrapper {
      display: none;
      margin-bottom: 1.25rem;
    }

    .mobile-os-select {
      width: 100%;
      height: 42px;
      border-radius: var(--radius-md);
      border: 1px solid var(--line);
      background: var(--white);
      padding: 0 1rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--ink);
      outline: none;
      box-shadow: var(--shadow-sm);
    }

    /* Cards */
    .card {
      width: 100%;
      background: var(--white);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: 1.75rem;
      margin-bottom: 1.5rem;
      box-shadow: var(--shadow-sm);
      transition: border-color 200ms ease, box-shadow 200ms ease;
    }

    .card:hover {
      border-color: var(--border-hover);
      box-shadow: var(--shadow-md);
    }

    .card-head {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 0.625rem;
    }

    .card-title {
      margin: 0;
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--ink);
      letter-spacing: -0.01em;
    }

    .step-badge {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-md);
      background: var(--ocean);
      color: white;
      font-size: 0.8125rem;
      font-weight: 700;
    }

    .card-desc {
      margin: 0 0 1.25rem;
      font-size: 0.875rem;
      color: var(--text-muted);
      line-height: 1.6;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      width: 100%;
      padding: 0.75rem 1.25rem;
      font-size: 0.875rem;
      font-weight: 600;
      font-family: var(--font-ui);
      border-radius: var(--radius-md);
      border: none;
      cursor: pointer;
      text-decoration: none;
      transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease;
    }

    .btn:active { transform: scale(0.98); }
    .btn:focus-visible { outline: 2px solid var(--ocean); outline-offset: 2px; }

    .btn-primary {
      background: var(--slate-950);
      color: white;
      box-shadow: 0 10px 18px rgba(15, 23, 42, 0.14);
    }

    .btn-primary:hover { background: var(--slate-900); }

    .btn-secondary {
      background: var(--white);
      color: var(--slate-700);
      border: 1px solid var(--line);
      box-shadow: var(--shadow-sm);
    }

    .btn-secondary:hover {
      background: var(--slate-50);
      border-color: var(--slate-300);
      color: var(--slate-900);
    }

    /* Fingerprint */
    .fingerprint-label {
      display: block;
      font-size: 0.6875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-faint);
      margin-bottom: 0.375rem;
    }

    .fingerprint-box {
      width: 100%;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.75rem;
      line-height: 1.5;
      background: var(--slate-50);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: 1rem 1.125rem;
      word-break: break-all;
      color: var(--ink);
      transition: border-color 160ms ease, background-color 160ms ease;
      cursor: copy;
    }

    .fingerprint-box:hover { border-color: var(--ocean); background: var(--slate-100); }

    /* Tabs */
    .tab-list {
      position: relative;
      display: inline-flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      margin-bottom: 1.5rem;
      padding: 0.25rem;
      background: var(--slate-100);
      border-radius: var(--radius-lg);
      border: 1px solid var(--line);
      width: fit-content;
      max-width: 100%;
    }

    .tab-btn {
      appearance: none;
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-family: inherit;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.5rem 1rem;
      border-radius: var(--radius-md);
      cursor: pointer;
      position: relative;
      z-index: 1;
      transition: color 200ms ease;
    }

    .tab-btn:hover { color: var(--ink); }
    .tab-btn.active { color: white; }
    .tab-btn:focus-visible { outline: 2px solid var(--ocean); outline-offset: 2px; }

    .tab-indicator {
      position: absolute;
      top: 4px;
      bottom: 4px;
      border-radius: var(--radius-md);
      background: var(--slate-950);
      box-shadow: var(--shadow-sm);
      transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 0;
      pointer-events: none;
    }

    .tab-panel { display: none; }
    .tab-panel.active { display: block; animation: fade-in 200ms ease both; }

    @keyframes fade-in {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .steps { margin: 0; padding-left: 1.25rem; color: var(--text-muted); font-size: 0.875rem; line-height: 1.7; }
    .steps li { margin-bottom: 0.5rem; }
    .steps li:last-child { margin-bottom: 0; }
    .steps code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.8125em;
      background: var(--slate-100);
      border: 1px solid var(--line);
      border-radius: 0.375rem;
      padding: 0.125rem 0.375rem;
      color: var(--ocean);
    }
    .steps strong { color: var(--ink); }

    /* Back links / Footer navigation matching /health */
    .footer-nav {
      width: 100%;
      max-width: 960px;
      margin: 2rem auto 0;
      padding-top: 1.5rem;
      border-top: 1px solid var(--line);
      display: flex;
      flex-wrap: wrap;
      gap: 2rem;
      justify-content: space-between;
      align-items: center;
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--slate-700);
      text-decoration: none;
      transition: color 160ms ease;
      padding: 0.5rem 0.875rem;
      margin: -0.5rem -0.875rem;
    }

    .back-link span {
      display: inline-block;
      transition: transform 200ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .back-link:hover {
      color: var(--ocean);
    }

    .back-link:hover span {
      transform: translateX(-4px);
    }

    @media (max-width: 640px) {
      .card-head { flex-direction: column; align-items: flex-start; gap: 0.5rem; }
      .footer-nav { flex-direction: column; gap: 1rem; align-items: center; }
      .tab-list { display: none !important; }
      .mobile-select-wrapper { display: block !important; }
    }
  </style>
</head>
<body>
  <div class="page-reveal">
    <div style="margin-bottom: 2rem;">
      <h1 style="margin: 0; font-size: clamp(1.5rem, 3vw, 2rem); font-weight: 800; letter-spacing: -0.02em; color: var(--ink);">Sentrix Trust Center</h1>
      <p style="margin: 0.5rem 0 0; font-size: 0.9375rem; color: var(--text-muted); line-height: 1.6; max-width: 60ch;">Follow the steps below to install the root certificate on your device so Sentrix is fully trusted and your local lab connection is marked as secure.</p>
    </div>

    <!-- Step 1: Download & Fingerprint -->
    <section class="card" aria-labelledby="step-1-title">
      <div class="card-head">
        <span class="step-badge" aria-hidden="true">1</span>
        <h2 id="step-1-title" class="card-title">Download Root CA Certificate</h2>
      </div>
      <p class="card-desc">Get the secure root certificate signed by the Sentrix PKI. This certificate establishes trust for all local Sentrix services.</p>
      <a href="/api/trust/ca" class="btn btn-primary" download style="margin-bottom: 1.25rem;">Download Root CA Certificate (.crt)</a>
      <div style="border-top: 1px solid var(--line); padding-top: 1rem;">
        <p style="font-size: 0.8125rem; color: var(--text-muted); margin: 0 0 0.5rem 0;"><strong>Optional:</strong> Verify the SHA-256 fingerprint matches your server setup to ensure authenticity.</p>
        <span class="fingerprint-label">SHA-256 Fingerprint</span>
        <div class="fingerprint-box" id="fingerprint" title="Click to copy fingerprint">${metadata.fingerprintSha256}</div>
      </div>
    </section>

    <!-- Step 2: Certificate Installation Guide -->
    <section class="card" aria-labelledby="step-2-title">
      <div class="card-head">
        <span class="step-badge" aria-hidden="true">2</span>
        <h2 id="step-2-title" class="card-title">Certificate Installation Guide</h2>
      </div>
      <p class="card-desc">Select your operating system for step-by-step installation instructions.</p>

      <div class="mobile-select-wrapper">
        <select id="mobile-os-select" class="mobile-os-select" onchange="switchTab(this.value)">
          <option value="windows">Windows</option>
          <option value="macos">macOS</option>
          <option value="ios">iOS / iPadOS</option>
          <option value="android">Android</option>
          <option value="linux">Linux</option>
        </select>
      </div>

      <div class="tab-list" role="tablist" aria-label="Platform installation guides" id="tab-list">
        <button class="tab-btn active" role="tab" aria-selected="true" aria-controls="panel-windows" id="tab-windows" onclick="switchTab('windows', this)">Windows</button>
        <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-macos" id="tab-macos" onclick="switchTab('macos', this)">macOS</button>
        <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-ios" id="tab-ios" onclick="switchTab('ios', this)">iOS / iPadOS</button>
        <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-android" id="tab-android" onclick="switchTab('android', this)">Android</button>
        <button class="tab-btn" role="tab" aria-selected="false" aria-controls="panel-linux" id="tab-linux" onclick="switchTab('linux', this)">Linux</button>
        <span class="tab-indicator" id="tab-indicator" aria-hidden="true"></span>
      </div>

      <div id="panel-windows" class="tab-panel active" role="tabpanel" aria-labelledby="tab-windows">
        <ol class="steps">
          <li>Download and open <code>sentrix-root-ca.crt</code>.</li>
          <li>Click <strong>Install Certificate…</strong> and choose <strong>Local Machine</strong>.</li>
          <li>Select <strong>Place all certificates in the following store</strong> and browse to <strong>Trusted Root Certification Authorities</strong>.</li>
          <li>Complete the wizard and restart your browser.</li>
        </ol>
      </div>

      <div id="panel-macos" class="tab-panel" role="tabpanel" aria-labelledby="tab-macos">
        <ol class="steps">
          <li>Double-click the downloaded <code>.crt</code> file to open <strong>Keychain Access</strong>.</li>
          <li>Locate <strong>Sentrix Root CA</strong> in the Certificates category.</li>
          <li>Right-click → <strong>Get Info</strong> → Expand <strong>Trust</strong>.</li>
          <li>Set <strong>When using this certificate</strong> to <strong>Always Trust</strong>.</li>
        </ol>
      </div>

      <div id="panel-ios" class="tab-panel" role="tabpanel" aria-labelledby="tab-ios">
        <ol class="steps">
          <li>Open the download link in Safari and allow the profile download.</li>
          <li>Go to <strong>Settings → Profile Downloaded</strong> and tap <strong>Install</strong>.</li>
          <li>Go to <strong>Settings → General → About → Certificate Trust Settings</strong>.</li>
          <li>Enable full trust for <strong>Sentrix Root CA</strong>.</li>
        </ol>
      </div>

      <div id="panel-android" class="tab-panel" role="tabpanel" aria-labelledby="tab-android">
        <ol class="steps">
          <li>Open <strong>Settings → Security → Encryption &amp; credentials → Install a certificate</strong>.</li>
          <li>Select <strong>CA certificate</strong> and confirm the warning.</li>
          <li>Choose the downloaded <code>sentrix-root-ca.crt</code> file from storage.</li>
        </ol>
      </div>

      <div id="panel-linux" class="tab-panel" role="tabpanel" aria-labelledby="tab-linux">
        <ol class="steps">
          <li>Copy the certificate to <code>/usr/local/share/ca-certificates/sentrix-root-ca.crt</code>.</li>
          <li>Run <code>sudo update-ca-certificates</code> in a terminal.</li>
        </ol>
      </div>
    </section>

    <!-- Step 3: Verify Connection -->
    <section class="card" aria-labelledby="step-3-title">
      <div class="card-head">
        <span class="step-badge" aria-hidden="true">3</span>
        <h2 id="step-3-title" class="card-title">Verify Connection</h2>
      </div>
      <p class="card-desc">After installing the certificate, verify secure access to your Sentrix local environment.</p>
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
        <a href="https://sentrix.local/health" class="btn btn-primary" target="_blank" rel="noopener">Access via https://sentrix.local</a>
        <a href="https://${serverIp}:${serverPort}/health" class="btn btn-secondary" target="_blank" rel="noopener">Access via https://${serverIp}:${serverPort}</a>
      </div>
      <div style="margin-top: 1rem; display: flex; gap: 0.75rem; background: var(--slate-50); border: 1px solid var(--line); border-radius: var(--radius-md); padding: 1rem; font-size: 0.8125rem; color: var(--slate-600); line-height: 1.5;">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0; color: var(--ocean); margin-top: 0.1rem;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <span><strong>Tip:</strong> If your browser still displays a security warning or connection error after clicking the links, please restart your browser completely or verify that the certificate was successfully imported into your trusted root store.</span>
      </div>
    </section>

    <footer class="footer-nav">
      <a href="/" class="back-link"><span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg></span> Back to Dashboard</a>
      <a href="/api/trust/metadata" class="back-link">View CA Metadata (JSON)</a>
    </footer>
  </div>

  <script>
    function switchTab(platform, btn) {
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      const panel = document.getElementById('panel-' + platform);
      if (panel) panel.classList.add('active');

      if (btn) {
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        updateTabIndicator(btn);
      } else {
        const matchingBtn = document.getElementById('tab-' + platform);
        if (matchingBtn) {
          matchingBtn.classList.add('active');
          matchingBtn.setAttribute('aria-selected', 'true');
        }
      }

      const mobileSelect = document.getElementById('mobile-os-select');
      if (mobileSelect) mobileSelect.value = platform;
    }

    function updateTabIndicator(activeBtn) {
      if (window.innerWidth <= 640) return;
      const indicator = document.getElementById('tab-indicator');
      const tabList = document.getElementById('tab-list');
      if (!indicator || !tabList || !activeBtn) return;

      const btnRect = activeBtn.getBoundingClientRect();
      const listRect = tabList.getBoundingClientRect();
      indicator.style.left = (btnRect.left - listRect.left) + 'px';
      indicator.style.width = btnRect.width + 'px';
    }

    document.addEventListener('DOMContentLoaded', () => {
      const activeBtn = document.querySelector('.tab-btn.active');
      if (activeBtn) updateTabIndicator(activeBtn);
      const mobileSelect = document.getElementById('mobile-os-select');
      if (mobileSelect) mobileSelect.value = 'windows';
    });

    window.addEventListener('resize', () => {
      const activeBtn = document.querySelector('.tab-btn.active');
      if (activeBtn) updateTabIndicator(activeBtn);
    });

    const fp = document.getElementById('fingerprint');
    if (fp) {
      fp.addEventListener('click', () => {
        navigator.clipboard.writeText(fp.textContent.trim()).then(() => {
          const original = fp.textContent;
          fp.textContent = 'Copied to clipboard!';
          fp.style.color = 'var(--ocean)';
          setTimeout(() => {
            fp.textContent = original;
            fp.style.color = '';
          }, 1500);
        });
      });
    }
  </script>
</body>
</html>`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (error) {
    next(error);
  }
}
