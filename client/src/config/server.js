/**
 * Dynamic Server Configuration
 * Uses current domain/IP to ensure slave laptops connect to the correct server
 */

const getServerUrl = () => {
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
