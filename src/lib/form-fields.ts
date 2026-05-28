const NAME_ALLOWED = /[^A-Za-zА-Яа-яЁё\s'-]/g;
const TELEGRAM_ALLOWED = /[^a-zA-Z0-9_@]/g;
const PERSON_NAME_RE =
  /^[A-Za-zА-Яа-яЁё](?:[A-Za-zА-Яа-яЁё\s'-]*[A-Za-zА-Яа-яЁё])?$|^[A-Za-zА-Яа-яЁё]{2}$/;

export const DESCRIPTION_MAX_LENGTH = 2000;

const SUSPICIOUS_PATTERNS = [
  /<script\b/i,
  /<\/script>/i,
  /javascript:/i,
  /data:text\/html/i,
  /on[a-z]+\s*=/i,
  /<\?php/i,
  /\bunion\b[\s\S]*\bselect\b/i,
  /\bdrop\b[\s\S]*\btable\b/i,
  /\binsert\b[\s\S]*\binto\b/i,
  /\bdelete\b[\s\S]*\bfrom\b/i,
  /(\-\-|\#|\/\*|\*\/)/,
];

export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function extractRuPhoneDigits(value: string) {
  const digits = digitsOnly(value);
  if (!digits) return "";

  if (digits.startsWith("8")) {
    return `7${digits.slice(1)}`.slice(0, 11);
  }

  if (!digits.startsWith("7")) {
    return `7${digits}`.slice(0, 11);
  }

  return digits.slice(0, 11);
}

export function normalizeRuPhoneDigits(value: string) {
  return extractRuPhoneDigits(value);
}

export function formatRuPhone(value: string, previousFormatted = "") {
  const prevDigits = digitsOnly(previousFormatted);
  const isDeleting = value.length < previousFormatted.length;

  if (isDeleting && !digitsOnly(value)) {
    return "";
  }

  let digits = digitsOnly(value);
  if (!digits) return "";

  if (digits.startsWith("8")) {
    digits = `7${digits.slice(1)}`;
  } else if (!digits.startsWith("7")) {
    digits = `7${digits}`;
  }

  digits = digits.slice(0, 11);

  if (isDeleting && prevDigits.length > 0 && digits.length >= prevDigits.length) {
    digits = prevDigits.slice(0, -1);
  }

  if (!digits) return "";

  if (digits === "7") {
    if (isDeleting && prevDigits.length <= 1) return "";
    return "+7";
  }

  const national = digits.slice(1);
  let formatted = "+7";

  if (national.length > 0) {
    formatted += ` (${national.slice(0, 3)}`;
  }

  if (national.length >= 3) {
    formatted += `) ${national.slice(3, 6)}`;
  }

  if (national.length >= 6) {
    formatted += `-${national.slice(6, 8)}`;
  }

  if (national.length >= 8) {
    formatted += `-${national.slice(8, 10)}`;
  }

  return formatted;
}

export function isValidRuPhone(value: string) {
  const digits = extractRuPhoneDigits(value);
  return digits.length === 11 && digits.startsWith("7");
}

export function filterNameInput(value: string) {
  return value.replace(NAME_ALLOWED, "").replace(/\s{2,}/g, " ").slice(0, 60);
}

export function sanitizeName(value: string) {
  return filterNameInput(value.trim());
}

export function isValidPersonName(value: string) {
  const name = sanitizeName(value);
  if (name.length < 2 || name.length > 60) return false;
  return PERSON_NAME_RE.test(name);
}

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  const email = normalizeEmail(value);
  if (email.length > 120) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function filterTelegramInput(value: string) {
  const cleaned = value.replace(TELEGRAM_ALLOWED, "").slice(0, 33);
  if (!cleaned) return "";
  return cleaned.startsWith("@") ? cleaned : `@${cleaned.replace(/^@+/, "")}`;
}

export function normalizeTelegram(value: string) {
  const input = filterTelegramInput(value.trim());
  if (!input || input === "@") return "";
  return input;
}

export function isValidTelegram(value: string) {
  if (!value) return true;
  return /^@[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(value);
}

export function stripControlChars(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

export function sanitizeDescription(value: string) {
  return stripControlChars(value)
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim()
    .slice(0, DESCRIPTION_MAX_LENGTH);
}

export function containsSuspiciousContent(value: string) {
  return SUSPICIOUS_PATTERNS.some((pattern) => pattern.test(value));
}

export function isValidDescription(value: string) {
  const text = sanitizeDescription(value);
  if (!text) return true;
  if (containsSuspiciousContent(text)) return false;
  return text.length <= DESCRIPTION_MAX_LENGTH;
}
