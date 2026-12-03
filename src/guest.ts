// Shared guest-personalisation logic, used by the /admin link generator and
// by the invitation itself, so both always agree on how a guest is named.

export const COUPLE = { groom: 'Lasindu', bride: 'Dayara' } as const;

export const PREFIXES = ['Mr.', 'Mrs.', 'Miss', 'Mr. & Mrs.', 'Family', 'Dear'] as const;
export type Prefix = (typeof PREFIXES)[number];

const isPrefix = (p: string | null): p is Prefix => !!p && (PREFIXES as readonly string[]).includes(p);

/** "Mr. Sanjaya", "Sanjaya and Family", or just "Sanjaya" for Dear / no prefix. */
export function getDisplayName(prefix: string | null, name: string): string {
  const n = name.trim().replace(/\s+/g, ' ');
  if (!n) return '';
  switch (prefix) {
    case 'Mr.':
    case 'Mrs.':
    case 'Miss':
    case 'Mr. & Mrs.':
      return `${prefix} ${n}`;
    case 'Family':
      return `${n} and Family`;
    default: // 'Dear' is a message style, not part of the name
      return n;
  }
}

/** The message already opens with "Dear", so the Dear prefix is never repeated. */
export const getGreeting = (prefix: string | null, name: string) => `Dear ${getDisplayName(prefix, name)}`;

/** {baseURL}/{guestName}?prefix=… — the prefix travels as a query so the invitation can show the display name. */
export function buildGuestLink(baseUrl: string, prefix: Prefix, name: string): string {
  const n = name.trim().replace(/\s+/g, ' ');
  const path = encodeURIComponent(n);
  return prefix === 'Dear' ? `${baseUrl}/${path}` : `${baseUrl}/${path}?prefix=${encodeURIComponent(prefix)}`;
}

export function buildInviteMessage(prefix: Prefix, name: string, link: string): string {
  return `${getGreeting(prefix, name)} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${COUPLE.groom} & ${COUPLE.bride}`;
}

/** Reads the guest from the current URL (/{name}?prefix=… or legacy ?name=…). */
export function readGuestFromUrl(): string {
  const params = new URLSearchParams(window.location.search);
  const rawPrefix = params.get('prefix');
  const prefix = isPrefix(rawPrefix) ? rawPrefix : null;
  let name = window.location.pathname.replace(/^\/+|\/+$/g, '');
  try {
    name = decodeURIComponent(name);
  } catch {
    // malformed escape sequence: fall back to the raw text
  }
  if (!name || name.toLowerCase().startsWith('admin')) name = params.get('name') || '';
  return getDisplayName(prefix, name);
}
