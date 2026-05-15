# ShaktiSafe — Smart Women Safety System

Production-style Spring Boot application for women’s safety: registration, JWT authentication, emergency contacts, and GPS-based SOS alerts.

## Stack

| Layer | Technology |
|-------|------------|
| Backend | Java 17, Spring Boot 2.7, Spring Security, JPA |
| Database | H2 (dev) / MySQL (prod) |
| Frontend | HTML5, CSS3, JavaScript (modular) |
| Auth | JWT + BCrypt passwords |

## Project structure

```
src/main/java/com/safety/
  config/          Web, security
  controller/      REST APIs
  dto/             Request/response models
  exception/       API errors
  model/           JPA entities
  repository/      Data access
  security/        Token validation
  service/         Business logic
  utils/           JWT helper
src/main/resources/
  static/css/      Stylesheets
  static/js/       api-client, validators, app, admin
  static/          index.html, admin.html
  application*.properties
```

## Quick start

```bash
mvn spring-boot:run
```

| URL | Purpose |
|-----|---------|
| http://localhost:8080/ | User app |
| http://localhost:8080/admin.html | Admin dashboard |
| http://localhost:8080/api/health | Health check |
| http://localhost:8080/h2-console | DB console (dev only) |

**H2 console (dev):** JDBC `jdbc:h2:mem:safety_db`, user `sa`, password empty.

**Admin login:** `admin` / `admin123`

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login → JWT |
| GET | `/api/auth/me` | Bearer | Validate session |
| GET | `/api/contacts` | Bearer | List contacts |
| POST | `/api/contacts` | Bearer | Add contact |
| DELETE | `/api/contacts/{id}` | Bearer | Remove contact |
| POST | `/api/emergency/panic` | Bearer | Trigger SOS |
| GET | `/api/emergency/history` | Bearer | User alert history |
| GET | `/api/public/stats` | No | Public stats |
| GET | `/api/admin/*` | No* | Admin dashboard |

\* Admin routes are open in this demo; secure with proper auth in production.

## Profiles

- **dev** (default): in-memory H2, no MySQL required
- **prod**: MySQL — run with `-Dspring-boot.run.profiles=prod` and set credentials in `application-prod.properties`

## Production build

```bash
mvn package -DskipTests
java -jar target/smart-women-safety-1.0.0.jar
```

## Features

- Unified JSON API responses (`success`, `message`, `data`)
- Indian mobile validation (10 digits, starts 6–9)
- BCrypt password hashing
- 3-second SOS hold to prevent accidental alerts
- Server-side alert history
- Toast notifications and centralized `ApiClient` for reliable frontend calls
