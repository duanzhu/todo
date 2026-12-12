import { Temporal } from "temporal-polyfill";

const pad = (value: number) => String(value).padStart(2, "0");

export const today = (): Temporal.PlainDate => Temporal.Now.plainDateISO();

export const now = (): Temporal.PlainDateTime =>
  Temporal.Now.plainDateTimeISO();

export const nowLocalIso = (): string =>
  now().toString({ smallestUnit: "second" });

export const formatDate = (date: Temporal.PlainDate = today()): string =>
  `${date.year}-${pad(date.month)}-${pad(date.day)}`;

export const formatDateTime = (
  dateTime: Temporal.PlainDateTime = now(),
): string =>
  `${formatDate(dateTime.toPlainDate())} ${pad(dateTime.hour)}:${pad(dateTime.minute)}:${pad(dateTime.second)}`;

export const addDays = (date: string, days: number): string =>
  formatDate(Temporal.PlainDate.from(date).add({ days }));

export const weekdayOf = (date: string): number =>
  Temporal.PlainDate.from(date).dayOfWeek % 7;

export const parseStoredDateTime = (value: string): Temporal.PlainDateTime => {
  if (value.endsWith("Z") || value.endsWith("z")) {
    return Temporal.Instant.from(value)
      .toZonedDateTimeISO(Temporal.Now.timeZoneId())
      .toPlainDateTime();
  }
  return Temporal.PlainDateTime.from(value);
};

export const formatStoredDateTime = (value: string): string =>
  formatDateTime(parseStoredDateTime(value));
