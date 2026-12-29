# Hook Lab

A no-login A/B notebook for small YouTube channels. You change one thing per
upload; Hook Lab tells you whether the change actually did anything, and refuses
to declare a winner when the sample is too small.

**Live app:** https://hooklab.amplify.app

Built for the [AWS Amplify Your Ideas](https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas)
hackathon: the Amplify skill in the AWS Agent Toolkit was installed and used to
scaffold the project and its build, and the static output is hosted on AWS
Amplify Hosting (ap-southeast-2) on the free tier.

## What it does

- Records an experiment as two variants (A/B) with the two numbers a creator
  already has: impressions and views, plus the hook's continued-watching rate.
- Turns them into a hook rate and shows the difference in **percentage points
  with one decimal** (+2.2 / -2.2), so a small real gain is not rounded into a
  vague win and a rounded zero stays neutral.
- Shows **hold** instead of a winner when the sample is below the threshold, or
  when the two variants were measured over different windows.
- Imports a season of numbers as CSV: preview first, explicit confirm, and the
  whole file is rejected if any row fails validation (nothing is half-applied).
- Keeps everything in the browser's `localStorage`. No account, no backend, no
  upload, no analytics.

## Run it locally

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # static output in dist/
```

Node 22 is what the reviewed build used. `t.ts` is a small script that prints the
judging rules against the sample data: `npx tsx t.ts` (or compile it with the
project's TypeScript).

## CSV format

`sample/hook-lab-csv-valid-qa.csv` and `sample/hook-lab-csv-invalid-qa.csv` are
the QA fixtures. Column notes are in [README-CSV.md](README-CSV.md).

## Deploying

The live app is the static build uploaded to AWS Amplify Hosting as a zip (no Git
connection, no build step on Amplify). To redeploy, upload a new zip of `dist/`
in the Amplify console.

## Cost

Zero. Amplify Hosting serves static files from the free tier, and the account is
on the AWS Free plan, where no charges can occur at all: the plan ends after six
months or when its credits are used, whichever comes first.

## Data and disclaimer

All sample data is fictional. This is not affiliated with, endorsed by, or
connected to YouTube or Google. Metrics are the creator's own numbers entered by
hand or imported from their own export.

## License

MIT, see [LICENSE](LICENSE).
