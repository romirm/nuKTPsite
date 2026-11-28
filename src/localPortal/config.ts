// These local modes must never activate in a deployed build.
const isLocalDevelopment =
  import.meta.env.DEV &&
  ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

export const isReadOnlyLivePortal =
  isLocalDevelopment && import.meta.env["VITE_PORTAL_LIVE"] === "true";
export const isLocalPortalDemo =
  isLocalDevelopment && !isReadOnlyLivePortal && import.meta.env["VITE_PORTAL_DEMO"] === "true";
