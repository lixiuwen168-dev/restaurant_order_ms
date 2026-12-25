# Contributing to Table & Thyme

Thank you for contributing! Please follow these guidelines to keep the repository clean, reliable, and secure.

## Development Setup

1. Clone the repository and enable the local pre-push security hook:
   ```sh
   git config core.hooksPath .githooks
   ```
2. Copy environment templates (never commit real `.env` files):
   ```sh
   cp .env.example .env
   cp frontend/.env.example frontend/.env
   ```
3. Run the database and backend with Docker Compose:
   ```sh
   docker compose up --build
   ```
4. Run the frontend dev server:
   ```sh
   cd frontend
   npm install
   npm run dev
   ```

## Pull Request Checklist

- [ ] Code follows repository conventions (`.editorconfig`).
- [ ] No secrets, `.env` files, API keys, or private keys are included.
- [ ] Frontend changes pass `npm run build` (`tsc -b && vite build`).
- [ ] Backend changes compile and pass tests (`mvn test`).
- [ ] Database changes use a new Flyway migration file (`V{N}__description.sql`).
- [ ] Security-sensitive changes are clearly described in the PR body.

## Reporting Security Issues

Do **not** open a public issue for vulnerabilities. See [SECURITY.md](SECURITY.md).
