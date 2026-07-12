# ULIXES Account Portal V1.0.1

Independent registration-page prototype for ULIXES AI Solutions.

## Files

- `index.html` — semantic page structure and backend field hooks
- `styles.css` — isolated registration-page UI and responsive styling
- `script.js` — interactions, validation, demo submission, provider routing
- `auth-config.js` — public integration configuration only
- `ULIXES-register-v1.0.1-preview.html` — self-contained visual preview
- `AUTH-INTEGRATION.md` — production authentication integration notes
- `ANIMATION-SOURCES.md` — research and implementation references
- `REPLACE-BEFORE-LAUNCH.md` — production checklist

## V1.0.1 change

- Replaced the temporary identity-core SVG with the exact ULIXES emblem supplied by the client.
- All other layout, animation, form, validation, provider, and responsive behavior remains unchanged.

## Run locally

Use VS Code Live Server or another local HTTP server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/`.

Direct `file://` opening is suitable for visual review, but OAuth providers require registered HTTPS origins and callback URLs.

## Prototype behavior

- Email registration validates locally.
- In `demo` mode, no form data is sent or stored.
- Google, Microsoft, and Apple buttons use configured backend routes.
- When routes are not configured, a setup dialog appears rather than pretending registration succeeded.

## Backend-ready fields

The email form sends the following JSON when production mode and a registration endpoint are configured:

```json
{
  "fullName": "...",
  "company": "...",
  "email": "...",
  "password": "...",
  "marketingConsent": false
}
```

Passwords must be hashed on the server using a suitable password-hashing algorithm. Never store plain-text passwords.
