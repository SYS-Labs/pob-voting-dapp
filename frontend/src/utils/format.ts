import { ethers } from 'ethers';
import { NETWORKS } from '~/constants/networks';

export function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatContractAddress(address: string): string {
  return `${address.slice(0, 7)}...${address.slice(-5)}`;
}

export function formatDate(timestamp?: number): string {
  if (!timestamp) return 'TBA';
  // Show the zone (e.g. "UTC", "GMT+4") so deadlines are unambiguous.
  return new Date(timestamp * 1000).toLocaleString(undefined, { timeZoneName: 'short' });
}

export function normalizeAddress(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value) return null;
  if (value === ethers.ZeroAddress) return null;
  return value;
}

export function generateAvatarImage(username: string): string {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Curated palette based on project colors and complementary tones
  // Syscoin Orange, Blue, Green, Purple, Pink, Teal
  const palette = [
    '#f7931a', // Primary
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#8b5cf6', // Violet
    '#ec4899', // Pink
    '#06b6d4', // Cyan
  ];

  const colorIndex = Math.abs(hash) % palette.length;
  const primaryColor = palette[colorIndex];
  // Darker shade for pattern/gradient
  // Since we don't have a color manipulator lib, we'll just use black with opacity overlay

  const patternType = Math.abs(hash >> 8) % 4; // 0: Solid/Gradient, 1: Stripes, 2: Dots, 3: Radial

  // We construct a simple SVG Data URI
  let svgContent = '';
  const size = 100;

  switch (patternType) {
    case 0: // Linear Gradient
      svgContent = `
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:${primaryColor};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${primaryColor};stop-opacity:0.6" />
          </linearGradient>
        </defs>
        <rect width="${size}" height="${size}" fill="url(#grad)" />
      `;
      break;
    case 1: // Stripes
      svgContent = `
        <defs>
          <pattern id="stripes" width="20" height="20" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <rect width="10" height="20" fill="${primaryColor}" />
            <rect x="10" width="10" height="20" fill="${primaryColor}" fill-opacity="0.7" />
          </pattern>
        </defs>
        <rect width="${size}" height="${size}" fill="url(#stripes)" />
      `;
      break;
    case 2: // Dots
      svgContent = `
        <defs>
          <pattern id="dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="${primaryColor}" />
            <circle cx="10" cy="10" r="4" fill="white" fill-opacity="0.2" />
          </pattern>
        </defs>
        <rect width="${size}" height="${size}" fill="url(#dots)" />
      `;
      break;
    case 3: // Radial Gradient
      svgContent = `
        <defs>
          <radialGradient id="grad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" style="stop-color:${primaryColor};stop-opacity:1" />
            <stop offset="100%" style="stop-color:${primaryColor};stop-opacity:0.5" />
          </radialGradient>
        </defs>
        <rect width="${size}" height="${size}" fill="rgb(30,30,30)" />
        <rect width="${size}" height="${size}" fill="url(#grad)" />
      `;
      break;
  }

  // Encode SVG for Data URI
  const encodedSvg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${svgContent}</svg>`);
  return `data:image/svg+xml;charset=utf-8,${encodedSvg}`;
}

/**
 * Format transaction hash
 */
export function formatTxHash(hash: string): string {
  return `${hash.slice(0, 6)}...${hash.slice(-4)}`;
}

/**
 * Get block explorer link for transaction
 */
export function getExplorerTxLink(chainId: number, txHash: string): string {
  const network = NETWORKS[chainId];
  const explorerUrl = network?.explorerUrl;

  if (!explorerUrl || explorerUrl === '#') return '#';
  return `${explorerUrl}/tx/${txHash}`;
}

/**
 * Get block explorer link for address
 */
export function getExplorerAddressLink(chainId: number, address: string): string {
  const network = NETWORKS[chainId];
  const explorerUrl = network?.explorerUrl;

  if (!explorerUrl || explorerUrl === '#') return '';
  return `${explorerUrl}/address/${address}`;
}

// Path prefixes on x.com / twitter.com that are not user handles
const X_RESERVED_PATHS = new Set([
  'i', 'intent', 'home', 'hashtag', 'search', 'explore',
  'notifications', 'messages', 'settings', 'compose', 'share', 'login',
]);

/**
 * Extract the @handle from an X (Twitter) profile or status URL.
 * Returns e.g. "@contiumx", or null when the URL has no resolvable handle
 * (e.g. https://x.com/i/status/123) so callers can fall back to logo-only.
 */
export function parseXHandle(url?: string | null): string | null {
  if (!url) return null;
  try {
    const { hostname, pathname } = new URL(url.trim());
    if (!/(^|\.)(x\.com|twitter\.com)$/i.test(hostname)) return null;
    const first = pathname.split('/').filter(Boolean)[0];
    if (!first) return null;
    const handle = first.replace(/^@+/, '');
    if (X_RESERVED_PATHS.has(handle.toLowerCase())) return null;
    if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) return null;
    return `@${handle}`;
  } catch {
    return null;
  }
}

/**
 * Validate YouTube URL
 */
export function isValidYouTubeUrl(url: string): boolean {
  const patterns = [
    /^https?:\/\/(www\.)?youtu\.be\/.+$/,
    /^https?:\/\/(www\.)?youtube\.com\/watch\?v=.+$/,
  ];
  return patterns.some(pattern => pattern.test(url));
}

/**
 * Validate generic URL
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
