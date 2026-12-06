type SheetName = 'rsvp' | 'wishes';

type SheetPayload = Record<string, string | number>;

// Paste the Web app URL (ends in /exec) from google-apps-script/code.gs deployment here.
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzwUak8ZouUPiN77c_oyq9Cw-Eubc73CeeSO3802U3HnSCQrNVdcbrOAg6_opI2OddSsg/exec';

export interface SheetWish {
  name: string;
  wish: string;
  time: string;
}

/** Wishes from the couple's Google Sheet ("Wishes" tab), newest first. */
export async function fetchWishesFromSheet(): Promise<SheetWish[]> {
  const res = await fetch(`${GOOGLE_SCRIPT_URL}?action=wishes&t=${Date.now()}`);
  const data = await res.json();
  return data && data.ok && Array.isArray(data.wishes) ? data.wishes : [];
}

export async function submitToGoogleSheet(sheet: SheetName, payload: SheetPayload): Promise<void> {
  if (!GOOGLE_SCRIPT_URL) {
    throw new Error('Missing GOOGLE_SCRIPT_URL');
  }

  const body = new URLSearchParams();
  body.append('sheet', sheet);
  body.append('payload', JSON.stringify(payload));

  // Google Apps Script web apps often run cross-origin without CORS headers.
  // no-cors still sends the request, but the response is opaque to the browser.
  await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
    },
    body: body.toString(),
  });
}
