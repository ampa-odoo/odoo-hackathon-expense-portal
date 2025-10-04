# Backend Setup Script for Windows PowerShell

Write-Host "🚀 Starting Expense Manager Backend Setup..." -ForegroundColor Cyan

# Step 1: Clean up duplicate schema
Write-Host "`n📁 Step 1: Cleaning up duplicate schema files..." -ForegroundColor Yellow
if (Test-Path "src\prisma") {
    Remove-Item -Path "src\prisma" -Recurse -Force
    Write-Host "✅ Removed duplicate schema from src/prisma" -ForegroundColor Green
} else {
    Write-Host "✅ No duplicate schema found" -ForegroundColor Green
}

# Step 2: Check if .env exists
Write-Host "`n🔧 Step 2: Checking environment configuration..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found!" -ForegroundColor Red
    Write-Host "Please create a .env file with your Railway PostgreSQL credentials" -ForegroundColor Yellow
    Write-Host "See .env.example for reference" -ForegroundColor Yellow
    Write-Host "`nExample DATABASE_URL format:" -ForegroundColor Cyan
    Write-Host 'DATABASE_URL="postgresql://user:password@domain:5432/database"' -ForegroundColor White
    exit 1
} else {
    Write-Host "✅ .env file found" -ForegroundColor Green
}

# Step 3: Generate Prisma Client
Write-Host "`n📦 Step 3: Generating Prisma Client..." -ForegroundColor Yellow
npx prisma generate
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Prisma Client generated successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to generate Prisma Client" -ForegroundColor Red
    exit 1
}

# Step 4: Run migrations
Write-Host "`n🗄️  Step 4: Running database migrations..." -ForegroundColor Yellow
Write-Host "This will create tables in your Railway PostgreSQL database" -ForegroundColor Cyan
npx prisma migrate dev --name init
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Database migrations completed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to run migrations" -ForegroundColor Red
    Write-Host "Please check your DATABASE_URL in .env file" -ForegroundColor Yellow
    exit 1
}

# Step 5: Start the server
Write-Host "`n🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host "`nTo start the development server, run:" -ForegroundColor Cyan
Write-Host "npm run dev" -ForegroundColor White
Write-Host "`nOr for production:" -ForegroundColor Cyan
Write-Host "npm start" -ForegroundColor White
Write-Host "`nHealth check will be available at: http://localhost:5000/health" -ForegroundColor Cyan
