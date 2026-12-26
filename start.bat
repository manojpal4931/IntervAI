@echo off
title FresherAI Launcher

echo [1/8] Starting Redis (6379)...
start "Redis (6379)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\shared\redis" && docker compose up"

timeout /t 5 /nobreak >nul

echo [2/8] Starting Auth Service (8001)...
start "Auth Service (8001)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\services\auth" && npm run dev"

echo [3/8] Starting Resume Service...
start "Resume Service" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\services\resume" && npm run dev"

echo [4/8] Starting Interview Service (8003)...
start "Interview Service (8003)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\services\interview" && npm run dev"

echo [5/8] Starting Roadmap Service (8004)...
start "Roadmap Service (8004)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\services\roadmap" && npm run dev"

echo [6/8] Starting Billing Service (8005)...
start "Billing Service (8005)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\services\billing" && npm run dev"

timeout /t 2 /nobreak >nul

echo [7/8] Starting API Gateway (8000)...
start "API Gateway (8000)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\backend\gateway" && npm run dev"

echo [8/8] Starting Frontend (5173)...
start "Frontend (5173)" cmd /k "cd /d "C:\Advanced Ai Mern Project\2.FresherAi\frontend" && npm run dev"

echo.
echo ==========================================
echo   All 8 FresherAI Services Started!
echo ==========================================
pause
