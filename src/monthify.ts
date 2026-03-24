import { Dateify } from "./dateify";
import { Dayify } from "./dayify";

/** Configuration options for {@link Monthify}. */
export interface MonthifyOptions {
  /** Whether to include days from adjacent months in the calendar grid. Defaults to `true`. */
  includeAdjacentMonths?: boolean;
  /** First day of the week: `0` = Sunday, `1` = Monday. Defaults to `0`. */
  startOfWeek?: 0 | 1;
}

/**
 * Headless calendar engine that generates a month grid of {@link Dayify} entries.
 * Uses lazy evaluation — the day array is only generated when {@link getCalendar} is called.
 * Construction is O(1).
 *
 * @example
 * ```ts
 * const cal = new Monthify(2026, 3);
 * cal.daysInMonth;  // 31
 * cal.next();       // Monthify for April 2026
 *
 * const { weeks, flatten } = cal.getCalendar();
 * // weeks: Dayify[][] (rows of 7)
 * // flatten: (Dayify | null)[] (flat array)
 * ```
 */
export class Monthify {
  /** Full year (e.g. 2026). */
  public readonly year: number;
  /** Month (1-based, January = 1). */
  public readonly month: number;

  private readonly options: MonthifyOptions;

  /**
   * Creates a new `Monthify`. Defaults to the current year/month if omitted.
   * Automatically normalizes overflow (e.g. month 13 → next January).
   *
   * @param year - Full year (e.g. 2026).
   * @param month - 1-based month (1–12). Overflow is auto-normalized.
   * @param options - Calendar configuration.
   */
  constructor(year?: number, month?: number, options: MonthifyOptions = {}) {
    const now = new Dateify();
    this.year = year ?? now.getFullYear();
    this.month = month ?? (now.getMonth() + 1);
    this.options = {
      includeAdjacentMonths: true,
      startOfWeek: 0,
      ...options,
    };

    // Auto-normalize if month overflows (e.g. 13 → next year January)
    const d = Dateify.from(this.year, this.month, 1);
    this.year = d.getFullYear();
    this.month = d.getMonth() + 1;
  }

  // ------------------------------------------------------------------------
  // Navigation (lightweight — only passes numbers)
  // ------------------------------------------------------------------------

  /** Returns a `Monthify` for the next month. */
  next(): Monthify {
    return new Monthify(this.year, this.month + 1, this.options);
  }

  /** Returns a `Monthify` for the previous month. */
  prev(): Monthify {
    return new Monthify(this.year, this.month - 1, this.options);
  }

  /**
   * Returns a `Monthify` shifted by the given number of months.
   * @param months - Number of months to add (can be negative).
   */
  add(months: number): Monthify {
    return new Monthify(this.year, this.month + months, this.options);
  }

  /**
   * Creates a copy of this `Monthify`, optionally overriding options.
   * @param options - Partial options to merge.
   */
  clone(options?: Partial<MonthifyOptions>): Monthify {
    return new Monthify(this.year, this.month, { ...this.options, ...options });
  }

  // ------------------------------------------------------------------------
  // Comparison
  // ------------------------------------------------------------------------

  /** Returns `true` if both `Monthify` instances represent the same year and month. */
  eq(other: Monthify): boolean {
    return this.year === other.year && this.month === other.month;
  }

  // ------------------------------------------------------------------------
  // Lazy generators
  // ------------------------------------------------------------------------

  /** Total number of days in this month. */
  get daysInMonth(): number {
    return Dateify.from(this.year, this.month + 1, 0).getDate();
  }

  /**
   * Generates a complete calendar grid for this month.
   *
   * Returns both a flat array and a 2D week-based array of {@link Dayify} entries.
   * Adjacent-month cells are either filled with `Dayify` or `null` depending
   * on the `includeAdjacentMonths` option.
   *
   * @param addAdjacent - Override whether to include adjacent month days.
   * @returns An object with `weeks`, `flatten`, `numberOfWeeks`, and `numberOfDays`.
   */
  getCalendar<T extends boolean = true>(addAdjacent?: T) {
    const isAdjacent = addAdjacent ?? this.options.includeAdjacentMonths;
    const startOfWeek = this.options.startOfWeek ?? 0;

    const firstDayDate = Dateify.from(this.year, this.month, 1);
    const lastDayDate = Dateify.from(this.year, this.month, this.daysInMonth);

    // Calculate padding cells at the start and end of the grid
    let padStart = firstDayDate.getDay() - startOfWeek;
    if (padStart < 0) padStart += 7;

    let padEnd = 6 - (lastDayDate.getDay() - startOfWeek);
    if (padEnd < 0) padEnd += 7;

    const flatten: Array<Dayify | null> = [];

    // 1. Previous month padding
    if (padStart > 0) {
      const prevMonth = this.prev();
      const prevDaysCount = prevMonth.daysInMonth;
      for (let i = padStart - 1; i >= 0; i--) {
        flatten.push(
          isAdjacent ? new Dayify(Dateify.from(prevMonth.year, prevMonth.month, prevDaysCount - i)) : null
        );
      }
    }

    // 2. Current month days
    for (let i = 1; i <= this.daysInMonth; i++) {
      flatten.push(new Dayify(Dateify.from(this.year, this.month, i)));
    }

    // 3. Next month padding
    if (padEnd > 0) {
      const nextMonth = this.next();
      for (let i = 1; i <= padEnd; i++) {
        flatten.push(
          isAdjacent ? new Dayify(Dateify.from(nextMonth.year, nextMonth.month, i)) : null
        );
      }
    }

    // Split flat array into rows of 7 (one row per week)
    const weeks: Array<Array<Dayify | null>> = [];
    for (let i = 0; i < flatten.length; i += 7) {
      weeks.push(flatten.slice(i, i + 7));
    }

    return {
      weeks,
      flatten,
      numberOfWeeks: weeks.length,
      numberOfDays: flatten.length,
    };
  }
}
