# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **Table & Thyme (Restaurant Order System)**, please do **not** open a public GitHub issue with exploit details.

Instead:
1. Use GitHub **Private Vulnerability Reporting** (Security tab → Report a vulnerability) if enabled on this repository.
2. Include a clear description, affected component/file, reproduction steps, and potential impact.
3. Do not include real customer data, production credentials, or private keys in reports.

We aim to acknowledge reports within 48 hours and provide a remediation timeline after triage.

## Supported Versions

| Version / Branch | Supported |
| --- | --- |
| `main` (latest) | Yes |
| Older commits / tags | No |

## Production Security Checklist

Before deploying this repository to production:

- Set `SEED_DEMO_USERS=false` so default demo staff accounts are not created.
- Provide a strong, randomly generated `JWT_SECRET` (at least 32 random bytes; e.g. `openssl rand -base64 48`).
- Use dedicated least-privilege PostgreSQL credentials and do not expose port `5432` publicly.
- Restrict `CORS_ORIGINS` to your exact production frontend origin(s) over HTTPS.
- Terminate TLS/HTTPS in front of the Spring Boot API and WebSocket endpoint.
- Never commit `.env`, private keys, certificates, database dumps, or backup files.
- Rotate any secret immediately if it is ever accidentally committed or exposed in logs.

## Local Pre-Push Protection

Enable the repository's pre-push hook locally:

```sh
git config core.hooksPath .githooks
```
