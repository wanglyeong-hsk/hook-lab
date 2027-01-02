# CSV import format

Hook Lab imports a season of experiments from a CSV file. Import is staged: you
see a preview, and nothing is written until you confirm. If any row fails
validation the whole file is rejected, so a bad row never leaves half a season
behind.

## Columns

One row per variant, eight columns, in this order:

| Column | Type | Notes |
| --- | --- | --- |
| `experiment_id` | text | Groups the two rows of one experiment. An existing id is never overwritten. |
| `round` | text | `A` or `B`. A and B are rows, not columns. |
| `hook` | text | The hook used in that round. |
| `format` | text | Video format. If the two rounds differ, only the raw numbers are shown and no winner is named. |
| `window_hours` | number | Measurement window in hours, a whole number above 0. Mixed windows are held, not compared. |
| `views` | number | Whole number, 0 or more. Below 100 in either round the result is `hold`. |
| `continued_watching_pct` | number | Continued-watching rate, percent, 0 to 100. |
| `average_view_pct` | number | Average percentage viewed. May exceed 100 on replay. |

There is no `impressions` column and no hook-rate column: the app compares the
continued-watching rate and the average view rate, in percentage points.

## Samples

- `sample/hook-lab-csv-valid-qa.csv` imports cleanly and shows a winner.
- `sample/hook-lab-csv-invalid-qa.csv` has one bad row; the whole file is
  rejected and nothing changes.

Try both in the CSV panel. Change a variant's window to see the hold path, and
reload the page to confirm the board is still there.
