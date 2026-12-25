# Backend — Restaurant Order Management API

Spring Boot 3.3.5 REST & WebSocket API using Java 21, PostgreSQL 16, Flyway, and JWT authentication.

## Key Packages

- `auth/` — Registration, login, and current-user endpoints (`/api/auth/*`)
- `menu/` — Public menu read & admin category/item management (`/api/menu/*`)
- `order/` — Order creation, role-checked state machine, payment, and WebSocket events (`/api/orders/*`)
- `security/` — `SecurityConfig`, `JwtService`, `JwtAuthFilter`, `AuthUser`
- `common/` — `ApiException` and sanitized `GlobalExceptionHandler`
- `config/` — `DataInitializer` (dev demo users) and `WebSocketConfig` (STOMP `/ws`)
- `domain/` & `repo/` — JPA entities, enums, and Spring Data repositories

## Configuration Profiles

- **Default (`application.yml`)** — Local development (`server.port: 8080`, Flyway enabled, dev defaults).
- **Production (`application-prod.yml`)** — Activate with `SPRING_PROFILES_ACTIVE=prod`. Requires explicit `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, and `CORS_ORIGINS`; disables demo user seeding (`seed-demo-users: false`).

## Database Migrations

Schema and seed data are managed exclusively by Flyway under `src/main/resources/db/migration/`:
- `V1__init_schema.sql`
- `V2__seed_menu_and_tables.sql`

The file `database/restaurant_oms.sql` is kept only as a standalone reference script.

## Build & Run

```powershell
# Via Docker Compose from repository root
docker compose up --build -d

# Or locally with Maven
mvn test
mvn spring-boot:run
```
