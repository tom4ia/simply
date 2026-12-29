// The password helpers the desktop core provides, for the browser. Nothing in
// this file touches the network: there is no breach lookup, so `online` is
// always false and the score is a rough local estimate, not zxcvbn.

export const MIN_PASSWORD_LENGTH = 12;

const COMMON =
  /passw|qwert|asdf|zxcv|1234|2345|3456|4567|5678|6789|abcd|letmein|welcome|admin|iloveyou|monkey|dragon|mempal|cloudflare/gi;

/** 0 (guessable) to 4 (strong), the scale the meter already reads. */
export function strengthScore(password: string): number {
  // A repeated character or a common run is worth one character, not its length.
  const reduced = password.replace(COMMON, "*").replace(/(.)\1+/g, "$1");
  const unique = new Set(reduced).size;
  if (reduced.length < 8 || unique < 6) return 1;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((k) => k.test(reduced)).length;
  if (reduced.length >= 20 && unique >= 10) return 4;
  if (reduced.length >= 14 && kinds >= 3) return 4;
  if (reduced.length >= 12 && (kinds >= 2 || reduced.length >= 16)) return 3;
  return 2;
}

export function checkPassword(password: string) {
  return { breached: false, count: 0, score: strengthScore(password), online: false };
}

// Same alphabet and shape as the desktop generator (password_check.rs).
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const GROUPS = 4;
const GROUP_LENGTH = 5;

export function generatePassword(): string {
  // Bytes past the last whole multiple of 31 are redrawn, so every symbol is
  // equally likely.
  const limit = 256 - (256 % ALPHABET.length);
  let symbols = "";
  while (symbols.length < GROUPS * GROUP_LENGTH) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < limit) symbols += ALPHABET[byte % ALPHABET.length];
  }
  return symbols.match(new RegExp(`.{${GROUP_LENGTH}}`, "g"))!.join("-");
}
