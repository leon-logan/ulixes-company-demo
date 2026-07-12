# Replace before launch

## Authentication

- Change `mode` to `production` only after backend routes are complete.
- Add the email registration endpoint.
- Add Google, Microsoft, and Apple routes.
- Register exact production domains and redirect URLs with each provider.
- Verify all provider responses on the server.
- Add email verification.
- Add account recovery and password reset.
- Add session management and sign-out.
- Add rate limiting and abuse protection.

## Legal and privacy

- Replace Terms of Use URL.
- Replace Privacy Policy URL.
- Confirm Quebec and Canadian privacy requirements with qualified counsel.
- Define consent logging and marketing opt-in handling.
- Add data retention and account-deletion workflows.

## Content

- Confirm whether company name is mandatory.
- Confirm whether personal consumer accounts are allowed.
- Confirm English/French copy.
- Replace the Sign in placeholder link.
- Confirm account benefits and post-registration destination.

## Branding and accessibility

- Confirm Google, Microsoft, and Apple button presentation against current provider guidelines.
- Test keyboard navigation and screen readers.
- Verify color contrast.
- Test reduced-motion behavior.
- Test mobile form autofill.

## Security

- Use HTTPS only.
- Add CSRF protection where applicable.
- Do not log passwords or provider tokens.
- Use secure, HTTP-only, SameSite session cookies.
- Hash passwords server-side.
- Apply a Content Security Policy.
