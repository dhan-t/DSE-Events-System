/**
 * Dynamic Server Configuration
 * Uses current domain/IP to ensure slave laptops connect to the correct server
 * Handles both web and desktop (file://) environments
 */

const getServerUrl = () => {
  // For Terminal/Desktop apps running via file:// protocol
  // The masterUrl should be in localStorage (set by TerminalSetup component)
  if (typeof window !== "undefined" && window.location.protocol === "file:") {
    const masterUrl = localStorage.getItem("masterUrl");
    if (masterUrl) {
      console.log(`🌐 Using Terminal Master URL: ${masterUrl}`);
      return masterUrl;
    }
    // Fallback - should not reach here if TerminalSetup worked correctly
    console.warn("⚠️ No masterUrl found in localStorage for file:// protocol");
    return "http://localhost:5000";
  }

  // In development, allow override via environment variable
  if (import.meta.env.VITE_SERVER_URL) {
    return import.meta.env.VITE_SERVER_URL;
  }

  // Use current location's hostname (IP or domain) instead of localhost
  // This ensures slave laptops connect to the master server
  const protocol = window.location.protocol; // http: or https:
  let hostname = window.location.hostname; // Current IP or domain

  // Handle IPv6 addresses - they need to be wrapped in brackets
  if (hostname.includes(":")) {
    hostname = `[${hostname}]`;
  }

  const serverPort = import.meta.env.VITE_SERVER_PORT || 5000;

  const url = `${protocol}//${hostname}:${serverPort}`;
  console.log(`🌐 Server URL configured: ${url}`);
  return url;
};

export const SERVER_URL = getServerUrl();

// For Socket.IO connections
export const SOCKET_URL = SERVER_URL;

console.log(`🌐 Configured Server URL: ${SERVER_URL}`);
