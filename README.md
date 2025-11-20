
# QR-Code Proof Check CSV
che
Proof

This is a simple static implementation that checks whether a scanned QR code number is present in a CSV.

How it works
- Place index.html, check.js and list.csv in the same folder (e.g., the repository root or a /public folder).
- Host with GitHub Pages or any static hosting.
- Create QR codes that point to `https://your-host/path/index.html?id=<NUMBER>`.

Example:
- QR content: `https://example.com/index.html?id=12345`
- When a customer scans this on their phone, the page loads, fetches `list.csv`, and shows VALID if `12345` is in the CSV.

Notes & suggestions
- Use HTTPS and host on a public URL so phones can fetch the CSV.
- If your CSV is large (tens of thousands of rows) you may want to:
  - Preprocess it into a JSON lookup, or
  - Serve an API endpoint that does the lookup server-side for speed and privacy.
- If the codes contain commas/semicolons, ensure parsing rules match your CSV format; this simple parser splits on comma/semicolon/tab. For more complex CSVs, consider using PapaParse.
- For privacy, avoid putting sensitive user info in a public CSV. If entries must be private, implement a server-side check instead of downloading the entire CSV to the client.

Deployment on GitHub Pages
1. Add the 3 files to your repo (index.html, check.js, list.csv).
2. Enable GitHub Pages (Settings → Pages) pointing to the branch/folder you used.
3. Use the published URL in your QR codes.

If you want, I can:
- adapt this to your exact CSV format,
- provide a server-side (Node) lookup example if the CSV must remain private,
- or modify the UI and messages to match your branding.
