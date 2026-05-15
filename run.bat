@echo off
echo ShaktiSafe - Starting application...
echo.

REM Free port 8080 if a previous instance is still running
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8080 ^| findstr LISTENING') do (
    echo Stopping old process on port 8080 (PID %%a)...
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 /nobreak >nul
echo Starting Spring Boot...
call mvn spring-boot:run
