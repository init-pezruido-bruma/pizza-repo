/** 1 de enero de 2027, 00:00, hora de Monterrey (UTC-6). */
const JANUARY_TERMS_START_MS = Date.parse("2027-01-01T06:00:00.000Z");

export function januaryTermsAreActive(now = new Date()): boolean {
  return now.getTime() >= JANUARY_TERMS_START_MS;
}

export function msUntilJanuaryTerms(now = new Date()): number {
  return JANUARY_TERMS_START_MS - now.getTime();
}
