/**
 * Constructor parameter types for {@link Dateify.from}.
 * Accepts no args (now), a single date-like value, or individual components
 * with a **1-based month** (unlike native `Date` which uses 0-based).
 */
export type DateifyParams =
  | []
  | [value: string | number | Date]
  | [
      year: number,
      month: number, // 1-based (January = 1)
      date?: number,
      hours?: number,
      minutes?: number,
      seconds?: number,
      ms?: number
    ];

/**
 * Extended `Date` subclass with a pre-configured `Intl.DateTimeFormat` formatter
 * for fast, consistent date-time string output.
 *
 * @example
 * ```ts
 * const d = new Dateify();
 * d.format();     // "03/24/2026, 05:10:35 PM"
 * `Time: ${d}`;   // "Time: 03/24/2026, 05:10:35 PM"
 * ```
 */
export class Dateify extends Date {
  /** Shared `Intl.DateTimeFormat` instance for high-performance formatting. */
  static readonly formatter = new Intl.DateTimeFormat("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  /**
   * Day-of-week labels indexed by `Date.getDay()` (0 = Sunday).
   * Each entry contains `[full, single, two-letter, abbreviated]`.
   */
  static readonly DayLabels = [
    ['Sunday', 'S', 'SU', 'Sun'],
    ['Monday', 'M', 'MO', 'Mon'],
    ['Tuesday', 'T', 'TU', 'Tue'],
    ['Wednesday', 'W', 'WE', 'Wed'],
    ['Thursday', 'T', 'TH', 'Thu'],
    ['Friday', 'F', 'FR', 'Fri'],
    ['Saturday', 'S', 'SA', 'Sat'],
  ] as const;

  /**
   * Formats this date using the shared `Intl.DateTimeFormat` formatter.
   * @returns A formatted string, e.g. `"03/24/2026, 05:10:35 PM"`.
   */
  format(): string {
    return Dateify.formatter.format(this);
  }

  /**
   * Overrides `Date.toString()` so that string coercion uses the formatted output.
   * @returns The formatted date string.
   */
  override toString(): string {
    return this.format();
  }

  /** Creates a new `Dateify` instance with the same timestamp. */
  clone(): Dateify {
    return new Dateify(this.getTime());
  }

  /**
   * Returns a new `Dateify` shifted by the given number of days.
   * @param days - Number of days to add (can be negative).
   */
  addDays(days: number): Dateify {
    const d = this.clone();
    d.setDate(d.getDate() + days);
    return d;
  }

  /** Returns a new `Dateify` set to `00:00:00.000` of the same day. */
  startOfDay(): Dateify {
    const d = this.clone();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /** Returns a new `Dateify` set to `23:59:59.999` of the same day. */
  endOfDay(): Dateify {
    const d = this.clone();
    d.setHours(23, 59, 59, 999);
    return d;
  }

  /**
   * Returns the date portion as an ISO 8601 string (`YYYY-MM-DD`).
   * @returns e.g. `"2026-03-24"`
   */
  toISODate(): string {
    const year = this.getFullYear();
    const month = Dateify.pad(this.getMonth() + 1); // Month is 0-indexed
    const day = Dateify.pad(this.getDate());
    return `${year}-${month}-${day}`;
  }

  /** Returns `true` if this date is today (local time). */
  isToday(): boolean {
    const today = new Date();
    return (
      this.getDate() === today.getDate() &&
      this.getMonth() === today.getMonth() &&
      this.getFullYear() === today.getFullYear()
    );
  }

  /**
   * Returns a new `Dateify` adjusted to the given UTC offset.
   * @param offsetHours - Target timezone offset in hours (e.g. `7` for UTC+7, `-5` for EST).
   */
  toTimezone(offsetHours: number): Dateify {
    // 1. Get the local timezone offset relative to UTC (in minutes)
    const localOffset = this.getTimezoneOffset();

    // 2. Convert the target offset from hours to minutes
    const targetOffset = offsetHours * 60;

    // 3. Calculate the total difference in milliseconds
    const diffMs = (localOffset + targetOffset) * 60 * 1000;

    // 4. Return a new instance without mutating the original
    return new Dateify(this.getTime() + diffMs);
  }

  /**
   * Zero-pads a value to at least 2 digits.
   *
   * @param value - The value to pad. Falls back to `0` if nullish.
   * @returns A string of at least 2 characters, e.g. `"05"`, `"12"`.
   */
  static pad(value: string | number): string {
    return String(value ?? 0).padStart(2, "0");
  }

  /**
   * Checks whether a value represents a valid date.
   * Accepts `Date` instances, date strings, or timestamps.
   */
  static isValid(date: unknown): date is Date {
    if (date instanceof Date) {
      return !isNaN(date.getTime());
    }

    if (typeof date === "string" || typeof date === "number") {
      return !isNaN(new Date(date).getTime());
    }
    return false;
  }

  /**
   * Returns the number of days in a given month.
   * @param year - Full year (e.g. `2026`).
   * @param month - 1-based month (January = 1).
   */
  static daysInMonth(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
  }

  /**
   * Factory method that creates a `Dateify` with a **1-based month**.
   * Unlike `new Date(year, month)` which uses 0-based months, `Dateify.from(2026, 3)`
   * creates March 2026.
   *
   * @example
   * ```ts
   * Dateify.from();                    // now
   * Dateify.from("2026-03-24");        // from string
   * Dateify.from(2026, 3, 24, 17, 0); // March 24, 2026 17:00
   * ```
   */
  static from(...params: DateifyParams): Dateify {
    if (params.length === 0 || params[0] == null) {
      return new Dateify();
    }
    if (params.length === 1) {
      return new Dateify(params[0]);
    }

    // JS Date uses 0-based months (0–11). DateifyParams uses 1-based, so subtract 1.
    const year = params[0];
    const month = typeof params[1] === "number" ? params[1] - 1 : 0;
    const day = params[2] ?? 1;
    const hours = params[3] ?? 0;
    const minutes = params[4] ?? 0;
    const seconds = params[5] ?? 0;
    const ms = params[6] ?? 0;

    return new Dateify(year, month, day, hours, minutes, seconds, ms);
  }

  /**
   * Returns a day-of-week label.
   * @param value - Day index (0 = Sunday). Safely wraps negative values.
   * @param chars - Label format: `0` = full, `1` = single, `2` = two-letter, `3` = abbreviated.
   */
  static getDayLabel(value: number, chars: 0 | 1 | 2 | 3 = 0): string {
    const safeValue = ((value % 7) + 7) % 7; // Safe with negative values
    return Dateify.DayLabels[safeValue][chars];
  }

  /**
   * Returns this date's day-of-week label.
   * @param chars - Label format: `0` = full, `1` = single, `2` = two-letter, `3` = abbreviated.
   */
  getDayName(chars: 0 | 1 | 2 | 3 = 0): string {
    return Dateify.getDayLabel(this.getDay(), chars);
  }

  /** Returns `true` if the given year is a leap year. */
  static isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  /** Returns `true` if this date's year is a leap year. */
  isLeapYear(): boolean {
    return Dateify.isLeapYear(this.getFullYear());
  }
}
