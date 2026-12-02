import { getRootCAMetadata } from "../../lib/cert-manager.js";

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
    res.setHeader("Content-Disposition", 'attachment; filename="sentrix-root-ca.crt"');
    res.send(metadata.rawCert);
  } catch (error) {
    next(error);
  }
}

export async function getTrustPage(req, res, next) {
  try {
    const metadata = await getRootCAMetadata();
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sentrix Trust Center - Secure LAN Access</title>
  <style>
    :root {
      --bg: #f8fafc;
      --card-bg: #ffffff;
      --text: #0f172a;
      --text-muted: #64748b;
      --primary: #059669;
      --primary-hover: #047857;
      --border: #e2e8f0;
      --code-bg: #f1f5f9;
    }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) {
        --bg: #0f172a;
        --card-bg: #1e293b;
        --text: #f8fafc;
        --text-muted: #94a3b8;
        --primary: #10b981;
        --primary-hover: #059669;
        --border: #334155;
        --code-bg: #0f172a;
      }
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      margin: 0;
      padding: 24px;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
    }
    .container {
      max-width: 680px;
      width: 100%;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 1.5rem;
      padding: 2.5rem;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    }
    h1 {
      font-size: 1.85rem;
      margin-top: 0;
      margin-bottom: 0.5rem;
      font-weight: 800;
      letter-spacing: -0.025em;
    }
    .subtitle {
      color: var(--text-muted);
      font-size: 0.95rem;
      margin-bottom: 2rem;
      line-height: 1.5;
    }
    .card-section {
      background: var(--code-bg);
      border: 1px solid var(--border);
      border-radius: 1rem;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
    }
    .card-section h3 {
      margin-top: 0;
      margin-bottom: 0.75rem;
      font-size: 1.1rem;
      font-weight: 700;
    }
    .fingerprint {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.85rem;
      word-break: break-all;
      padding: 0.75rem;
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      margin-top: 0.5rem;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--primary);
      color: white;
      font-weight: 600;
      padding: 0.875rem 1.5rem;
      border-radius: 0.75rem;
      text-decoration: none;
      transition: background 0.2s;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      width: 100%;
      box-shadow: 0 4px 6px -1px rgba(5, 150, 105, 0.2);
    }
    .btn:hover {
      background: var(--primary-hover);
    }
    .btn-secondary {
      background: transparent;
      color: var(--text);
      border: 1px solid var(--border);
      box-shadow: none;
      margin-top: 0.75rem;
    }
    .btn-secondary:hover {
      background: var(--code-bg);
    }
    ol {
      margin: 0;
      padding-left: 1.25rem;
      color: var(--text-muted);
      line-height: 1.7;
    }
    li {
      margin-bottom: 0.5rem;
    }
    .platform-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    .tab-btn {
      padding: 0.5rem 1rem;
      background: var(--code-bg);
      border: 1px solid var(--border);
      border-radius: 0.5rem;
      color: var(--text);
      cursor: pointer;
      font-weight: 600;
      font-size: 0.85rem;
    }
    .tab-btn.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }
    .instructions {
      display: none;
    }
    .instructions.active {
      display: block;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Sentrix Trust Center</h1>
    <div class="subtitle">
      Install the Sentrix Root CA certificate on your device to securely access Sentrix over your local network without browser warning screens.
    </div>

    <div class="card-section">
      <h3>1. Download Root CA Certificate</h3>
      <p style="color: var(--text-muted); margin-top: 0; margin-bottom: 1rem; font-size: 0.9rem;">
        Get the secure root certificate signed by Sentrix PKI.
      </p>
      <a href="/api/trust/ca" class="btn">Download Root CA Certificate (.crt)</a>
    </div>

    <div class="card-section">
      <h3>2. Verify Certificate Fingerprint</h3>
      <p style="color: var(--text-muted); margin-top: 0; margin-bottom: 0.5rem; font-size: 0.9rem;">
        Confirm SHA-256 fingerprint matches your server setup:
      </p>
      <div class="fingerprint">${metadata.fingerprintSha256}</div>
    </div>

    <div class="card-section">
      <h3>3. Platform Installation Guide</h3>
      <div class="platform-tabs">
        <button class="tab-btn active" onclick="switchTab('windows', event)">Windows</button>
        <button class="tab-btn" onclick="switchTab('macos', event)">macOS</button>
        <button class="tab-btn" onclick="switchTab('ios', event)">iOS / iPadOS</button>
        <button class="tab-btn" onclick="switchTab('android', event)">Android</button>
        <button class="tab-btn" onclick="switchTab('linux', event)">Linux</button>
      </div>

      <div id="inst-windows" class="instructions active">
        <ol>
          <li>Download and open <code>sentrix-root-ca.crt</code>.</li>
          <li>Click <strong>Install Certificate...</strong> and choose <strong>Local Machine</strong>.</li>
          <li>Select <strong>Place all certificates in the following store</strong> and browse to <strong>Trusted Root Certification Authorities</strong>.</li>
          <li>Complete wizard and restart browser.</li>
        </ol>
      </div>

      <div id="inst-macos" class="instructions">
        <ol>
          <li>Double-click the downloaded <code>.crt</code> file to open <strong>Keychain Access</strong>.</li>
          <li>Locate <strong>Sentrix Root CA</strong> in certificates.</li>
          <li>Right-click → <strong>Get Info</strong> → Expand <strong>Trust</strong>.</li>
          <li>Set <strong>When using this certificate</strong> to <strong>Always Trust</strong>.</li>
        </ol>
      </div>

      <div id="inst-ios" class="instructions">
        <ol>
          <li>Open download link in Safari and allow profile download.</li>
          <li>Go to <strong>Settings > Profile Downloaded</strong> and tap <strong>Install</strong>.</li>
          <li>Go to <strong>Settings > General > About > Certificate Trust Settings</strong>.</li>
          <li>Enable full trust for <strong>Sentrix Root CA</strong>.</li>
        </ol>
      </div>

      <div id="inst-android" class="instructions">
        <ol>
          <li>Open <strong>Settings > Security > Encryption & credentials > Install a certificate</strong>.</li>
          <li>Select <strong>CA certificate</strong> and confirm warning.</li>
          <li>Choose downloaded <code>sentrix-root-ca.crt</code> file from storage.</li>
        </ol>
      </div>

      <div id="inst-linux" class="instructions">
        <ol>
          <li>Copy certificate to <code>/usr/local/share/ca-certificates/sentrix-root-ca.crt</code>.</li>
          <li>Run <code>sudo update-ca-certificates</code> in terminal.</li>
        </ol>
      </div>
    </div>

    <a href="/health" class="btn btn-secondary">Open Sentrix Connection Check / Dashboard</a>
    <a href="https://sentrix.local:4000/health" class="btn btn-secondary" style="margin-top: 0.5rem; background: var(--primary); color: white;">Access via https://sentrix.local</a>
  </div>

  <script>
    function switchTab(platform, event) {
      document.querySelectorAll('.instructions').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
      document.getElementById('inst-' + platform).classList.add('active');
      event.currentTarget.classList.add('active');
    }
  </script>
</body>
</html>
    `;
    res.setHeader("Content-Type", "text/html");
    res.send(html);
  } catch (error) {
    next(error);
  }
}
