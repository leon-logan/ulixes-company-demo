# Authentication integration map

## Important security boundary

The visual page is complete, but real account creation requires a server.

Never place any of the following in browser files:

- OAuth client secrets
- Apple private keys
- database credentials
- signing keys
- session secrets

Only public client IDs and public URLs may be exposed in `auth-config.js`.

## Email registration

Set:

```js
window.ULIXES_AUTH_CONFIG = {
  mode: "production",
  endpoints: {
    register: "/api/auth/register"
  }
};
```

The backend should:

1. Validate and normalize all fields.
2. Check for duplicate accounts.
3. Hash the password server-side.
4. Apply rate limiting and bot protection.
5. Send a verification email.
6. Create a secure, HTTP-only session cookie only after verification or according to the chosen policy.
7. Return JSON with an appropriate HTTP status.

## Google

Recommended production route:

```js
endpoints: {
  google: "/auth/google"
}
```

The route should initiate Google Identity Services / OpenID Connect and return to a registered HTTPS callback. The backend must verify the returned ID token or authorization response before creating a session.

Google recommends its rendered button because it stays aligned with current branding guidance. The custom prototype button may be replaced by the official rendered button at integration time without changing the page layout.

## Microsoft

Recommended production route:

```js
endpoints: {
  microsoft: "/auth/microsoft"
}
```

Register the application in Microsoft Entra and use MSAL or a standards-compliant OpenID Connect server library. Configure allowed account types and the exact redirect URI.

## Apple

Recommended production route:

```js
endpoints: {
  apple: "/auth/apple"
}
```

For web authentication, Apple requires a Services ID associated with a Sign in with Apple-enabled primary App ID. Configure the return URL and keep the private key on the server.

## OpenCart integration

A practical integration is to create three backend controller routes:

```text
/index.php?route=account/ulixes_register
/index.php?route=account/ulixes_oauth/google
/index.php?route=account/ulixes_oauth/microsoft
/index.php?route=account/ulixes_oauth/apple
```

Then place those URLs in `auth-config.js`. The frontend remains unchanged.
