# Hook Lab v2 + CSV review build (local only)

Base: the nine files in `hook-lab-v2-source.zip`, byte-verified against the locally reviewed Notion v2 snapshot. This is a local QA candidate, not a shared-repository update or deployment.

1. In this folder run `npm install` and `npm run build` using Node 22, then `npm run dev -- --host 127.0.0.1`.
2. Try the files in `sample/` using the CSV panel. Valid data is staged until explicit confirmation; any error blocks the entire file. Existing experiment IDs cannot be overwritten.
3. Match formats to see +12/+8 for the valid sample. Set the B format differently to verify raw A/B values with no winner or delta. Continued-watching rate 140% must be held; average percentage viewed 140% may be valid on replay. Refresh to verify persistence.

Unchanged: browser-local storage, 100-view threshold, and delete behavior. No AWS credentials required. No uploaded or real channel data.
