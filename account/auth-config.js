/**
 * ULIXES authentication integration configuration.
 *
 * Keep secrets on the server. Browser code may contain public client IDs and
 * public callback URLs only. Never place client secrets in this file.
 */
window.ULIXES_AUTH_CONFIG = {
  mode: "demo", // "demo" or "production"

  endpoints: {
    register: "", // Example: "/api/auth/register"
    login: "",    // Example: "/api/auth/login"
    google: "",   // Recommended: server route such as "/auth/google"
    microsoft: "",// Recommended: server route such as "/auth/microsoft"
    apple: ""     // Recommended: server route such as "/auth/apple"
  },

  google: {
    clientId: "", // Public Google OAuth client ID
    callbackEndpoint: "" // Backend endpoint that verifies the Google credential
  },

  redirectAfterRegistration: "",
  redirectAfterLogin: ""
};
