# CSV import format

Hook Lab imports a season of experiments from a CSV file. Import is staged: you
see a preview, and nothing is written until you confirm. If any row fails
validation the whole file is rejected, so a bad row never leaves half a season
behind.

## Columns

| Column | Type | Notes |
| --- | --- | --- |
| `id` | text | Experiment id. An existing id is never overwritten. |
| `title` | text | Free text, e.g. `오프닝 훅: 질문형 vs 상황형`. |
| `hook` | text | The one variable that changed. |
| `window_hours` | number | Measurement window for each variant. Mixed windows are held, not compared. |
| `a_views`, `b_views` | number | Views per variant. Below the threshold the result is `hold`. |
| `a_impressions`, `b_impressions` | number | Impressions per variant. |
| `a_continued`, `b_continued` | number | Continued-watching rate, percent. Bounded at 100. |
| `a_avg_view_rate`, `b_avg_view_rate` | number | Average percentage viewed. May exceed 100 on replay. |

## Samples

- `sample/hook-lab-csv-valid-qa.csv` imports cleanly and shows a winner.
- `sample/hook-lab-csv-invalid-qa.csv` has one bad row; the whole file is
  rejected and nothing changes.

Try both in the CSV panel. Change a variant's window to see the hold path, and
reload the page to confirm the board is still there.
