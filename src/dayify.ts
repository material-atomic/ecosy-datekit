import { Dateify } from "./dateify";

/**
 * Lightweight, immutable day-level wrapper around {@link Dateify}.
 * Pre-computes commonly used values (day, month, year, dayOfWeek, isToday, isWeekend)
 * at construction time for fast access during rendering.
 *
 * @example
 * ```ts
 * const today = new Dayify();
 * today.day;       // 24
 * today.isWeekend; // false
 * today.next();    // Dayify for tomorrow
 * today.gt(other); // true if this is after other
 * ```
 */
export class Dayify {
  /** The underlying {@link Dateify} instance. */
  public readonly date: Dateify;

  /** Day of the month (1–31). */
  public readonly day: number;
  /** Month (1-based, January = 1). */
  public readonly month: number;
  /** Full year (e.g. 2026). */
  public readonly year: number;
  /** Day of the week (0 = Sunday, 6 = Saturday). */
  public readonly dayOfWeek: number;
  /** `true` if this day is today (local time). */
  public readonly isToday: boolean;
  /** `true` if this day is Saturday or Sunday. */
  public readonly isWeekend: boolean;

  /**
   * Creates a `Dayify` from a {@link Dateify} instance.
   * Defaults to the current date if none is provided.
   */
  constructor(date: Dateify = new Dateify()) {
    this.date = date;

    // Extract values once at construction time for fast access
    this.day = date.getDate();
    this.month = date.getMonth() + 1; // 1-based
    this.year = date.getFullYear();
    this.dayOfWeek = date.getDay();

    this.isToday = date.isToday();
    this.isWeekend = this.dayOfWeek === 0 || this.dayOfWeek === 6;
  }

  // ------------------------------------------------------------------------
  // Immutable date operations
  // ------------------------------------------------------------------------

  /** Returns a `Dayify` for the next day. */
  next(): Dayify {
    return new Dayify(this.date.addDays(1));
  }

  /** Returns a `Dayify` for the previous day. */
  prev(): Dayify {
    return new Dayify(this.date.addDays(-1));
  }

  /**
   * Returns a `Dayify` shifted by the given number of days.
   * @param days - Number of days to add (can be negative).
   */
  add(days: number): Dayify {
    return new Dayify(this.date.addDays(days));
  }

  // ------------------------------------------------------------------------
  // Comparison
  // ------------------------------------------------------------------------

  /**
   * Compares this day to another by normalizing both to start-of-day.
   * @returns `1` if this is after, `-1` if before, `0` if same day.
   */
  compareTo(other: Dayify): 1 | 0 | -1 {
    const thisTime = this.date.startOfDay().getTime();
    const otherTime = other.date.startOfDay().getTime();

    if (thisTime > otherTime) return 1;
    if (thisTime < otherTime) return -1;
    return 0;
  }

  /** Returns `true` if this day is before `other`. */
  lt(other: Dayify): boolean {
    return this.compareTo(other) === -1;
  }

  /** Returns `true` if this day is after `other`. */
  gt(other: Dayify): boolean {
    return this.compareTo(other) === 1;
  }

  /** Returns `true` if this day is the same as `other`. */
  eq(other: Dayify): boolean {
    return this.compareTo(other) === 0;
  }
}
