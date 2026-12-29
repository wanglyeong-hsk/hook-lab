# Amplify skill evidence

Logs from the build machine, recording the AWS Agent Toolkit steps used for Hook Lab.

One redaction: in `skill-install.log` the name of the local coding agent was replaced with `[AI coding agent]`. Nothing else was changed. `local-init.log` already carried `[private project directory]` in place of the project path.

| File | What it shows |
| --- | --- |
| `skill-install.log` | The AWS Agent Toolkit installed the official `aws-amplify` skill (v3) into the local skills directory (Dec 17, 2026). |
| `local-init.log` | The skill's Gen 3 local init run for this app: frontend-only, config written to `amplify.jsonc`. |
| `amplify.jsonc` | The config that init produced: `npm ci`, `npm run build`, output `dist`, no backend. |

Hook Lab is a static Vite + TypeScript build. It was deployed to AWS Amplify Hosting as a zip upload with the build step off, so the config above is the setup step rather than a hosted build.
