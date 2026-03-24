import { Dateify } from "./dateify";
import { Monthify, type MonthifyOptions } from "./monthify";

/**
 * Year-level calendar manager built on top of {@link Monthify}.
 * Uses lazy evaluation — the 12-month array is only created when
 * the `months` getter is accessed.
 *
 * @example
 * ```ts
 * const y = new Yearify(2026);
 * y.isLeapYear;           // false
 * y.months;               // Monthify[12]
 * y.getQuarter(1);        // [Jan, Feb, Mar] as Monthify[]
 * y.next();               // Yearify for 2027
 * ```
 */
export class Yearify {
  /** Full year (e.g. 2026). */
  public readonly year: number;
  private readonly monthOptions: MonthifyOptions;

  /**
   * Creates a new `Yearify`. Construction is O(1).
   * @param year - The year to represent. Defaults to the current year.
   * @param monthOptions - Options forwarded to each {@link Monthify} (e.g. `startOfWeek`).
   */
  constructor(year?: number, monthOptions: MonthifyOptions = {}) {
    this.year = year ?? new Dateify().getFullYear();
    this.monthOptions = monthOptions;
  }

  // ------------------------------------------------------------------------
  // Lazy generators
  // ------------------------------------------------------------------------

  /**
   * Returns an array of 12 {@link Monthify} instances (January–December).
   * The array is generated lazily on each access.
   */
  get months(): Monthify[] {
    return Array.from(
      { length: 12 },
      (_, i) => new Monthify(this.year, i + 1, this.monthOptions)
    );
  }

  /**
   * Returns the 3 months belonging to a specific quarter.
   * Useful for reporting dashboards or CMS analytics.
   *
   * @param quarter - Quarter number (1–4).
   * @returns An array of 3 {@link Monthify} instances.
   */
  getQuarter(quarter: 1 | 2 | 3 | 4): Monthify[] {
    const startMonth = (quarter - 1) * 3 + 1;
    return [
      new Monthify(this.year, startMonth, this.monthOptions),
      new Monthify(this.year, startMonth + 1, this.monthOptions),
      new Monthify(this.year, startMonth + 2, this.monthOptions),
    ];
  }

  // ------------------------------------------------------------------------
  // Navigation
  // ------------------------------------------------------------------------

  /** Returns a `Yearify` for the next year. */
  next(): Yearify {
    return new Yearify(this.year + 1, this.monthOptions);
  }

  /** Returns a `Yearify` for the previous year. */
  prev(): Yearify {
    return new Yearify(this.year - 1, this.monthOptions);
  }

  /**
   * Returns a `Yearify` shifted by the given number of years.
   * @param years - Number of years to add (can be negative).
   */
  add(years: number): Yearify {
    return new Yearify(this.year + years, this.monthOptions);
  }

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------

  /** `true` if this year is a leap year. */
  get isLeapYear(): boolean {
    return Dateify.isLeapYear(this.year);
  }

  /** Returns `true` if both `Yearify` instances represent the same year. */
  eq(other: Yearify): boolean {
    return this.year === other.year;
  }
}
