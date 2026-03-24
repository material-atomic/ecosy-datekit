# Changelog

## 0.1.0 (2026-03-25)

### Features

- **Dateify**: Extended `Date` subclass with `Intl.DateTimeFormat` formatter, timezone conversion, ISO date output, and leap year detection
- **Dateify**: Factory method `Dateify.from()` with 1-based month convention
- **Dateify**: Day-of-week labels with full, single, two-letter, and abbreviated formats
- **Dayify**: Immutable day-level wrapper with pre-computed properties (`day`, `month`, `year`, `dayOfWeek`, `isToday`, `isWeekend`)
- **Dayify**: Navigation (`next`, `prev`, `add`) and comparison (`lt`, `gt`, `eq`, `compareTo`)
- **Monthify**: Lazy calendar grid generator with adjacent-month padding and configurable week start
- **Monthify**: Auto-normalization for month overflow (e.g. month 13 → next January)
- **Yearify**: Year-level manager with lazy 12-month array and quarter access
- **Subpath exports**: `./dateify`, `./dayify`, `./monthify`, `./yearify`
- Zero dependencies — fully standalone package
