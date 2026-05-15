# Deploy ShaktiSafe to the cloud (Render + MySQL)

Your app stays online 24/7 only when hosted on a cloud server — not when running on your PC with ngrok.

## What you need

1. **GitHub** account and this project pushed to a repository
2. **Render** account — https://render.com (free tier available)
3. **MySQL database** — use Render MySQL, PlanetScale, Railway MySQL, or any hosted MySQL 8

## 1. Create MySQL database

On your MySQL host, create a database:

```sql
CREATE DATABASE safety_db;
```

Note the **host**, **port**, **username**, **password**, and database name.

## 2. Push code to GitHub

```bash
git init
git add .
git commit -m "ShaktiSafe ready for deploy"
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

## 3. Deploy on Render (Docker)

1. Render Dashboard → **New** → **Blueprint** (or **Web Service**)
2. Connect your GitHub repo
3. If using `render.yaml`, Render reads build settings automatically
4. Otherwise: **Environment** = Docker, **Dockerfile path** = `./Dockerfile`

### Environment variables (required)

| Variable | Example |
|----------|---------|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `MYSQL_HOST` | `your-db.host.com` |
| `MYSQL_PORT` | `3306` |
| `MYSQL_DATABASE` | `safety_db` |
| `MYSQL_USER` | `root` |
| `MYSQL_PASSWORD` | *(secret)* |
| `APP_JWT_SECRET` | long random string |
| `APP_ADMIN_USERNAME` | `admin` |
| `APP_ADMIN_PASSWORD` | strong password |

Render sets `PORT` automatically; the app uses it via `server.port=${PORT:8080}`.

## 4. After deploy

- App URL: `https://your-service.onrender.com`
- Admin: `https://your-service.onrender.com/admin.html`
- Feedback: scroll to **Feedback** on the home page

## Local MySQL (optional)

In `application.properties` set:

```properties
spring.profiles.active=mysql
```

Create DB and update `application-mysql.properties` with your MySQL password.

## Local dev (H2 file — no MySQL install)

Default profile `dev` stores data in `./data/safety_db.mv.db` (persists across restarts).

```powershell
.\run.bat
```

Stop server: `.\stop.bat` or close the terminal.

## H2 console (dev only)

http://localhost:8080/h2-console  
JDBC URL: `jdbc:h2:file:./data/safety_db`  
User: `sa` · Password: *(empty)*
