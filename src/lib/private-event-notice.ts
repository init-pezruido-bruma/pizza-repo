const TIME_ZONE = "America/Monterrey";

/** Inclusive: 00:00 del sábado 5 de diciembre de 2026, hora de Monterrey. */
const OPENS_AT = zonedTimeToUtc(2026, 12, 5, 0, 0, TIME_ZONE);

/** Exclusive: la ventana se cierra a las 23:59 de ese día, hora de Monterrey. */
const CLOSES_AT = zonedTimeToUtc(2026, 12, 5, 23, 59, TIME_ZONE);

export function isPrivateEventNoticeActive(now = new Date()): boolean {
  const time = now.getTime();
  return time >= OPENS_AT.getTime() && time < CLOSES_AT.getTime();
}

export function msUntilPrivateEventNoticeCloses(now = new Date()): number {
  return CLOSES_AT.getTime() - now.getTime();
}

function timeZoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");

  let hour = read("hour");
  if (hour === 24) hour = 0;

  const zonedAsUtc = Date.UTC(
    read("year"),
    read("month") - 1,
    read("day"),
    hour,
    read("minute"),
    read("second"),
  );

  return zonedAsUtc - instant.getTime();
}

function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const offset = timeZoneOffsetMs(utcGuess, timeZone);
  const corrected = new Date(utcGuess.getTime() - offset);
  const offsetAtCorrected = timeZoneOffsetMs(corrected, timeZone);
  if (offsetAtCorrected === offset) return corrected;
  return new Date(utcGuess.getTime() - offsetAtCorrected);
}
