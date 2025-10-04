# PowerShell script to test authentication endpoints
# Run: .\test-auth.ps1

$baseUrl = "http://localhost:5000"
$email = "testuser_$(Get-Random)@example.com"
$password = "test123456"

Write-Host "🧪 Testing Expense Manager Authentication API" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# Test 1: Health Check
Write-Host "Test 1: Health Check" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "✅ PASSED - Server is running" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED - Server not responding" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: Signup
Write-Host "Test 2: User Signup" -ForegroundColor Yellow
Write-Host "Email: $email" -ForegroundColor Gray
$signupBody = @{
    name = "Test User"
    email = $email
    password = $password
    confirmPassword = $password
    country = "United States"
    companyName = "Test Company Inc"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" -Method Post -Body $signupBody -ContentType "application/json"
    Write-Host "✅ PASSED - User created successfully" -ForegroundColor Green
    Write-Host "User ID: $($response.user.id)" -ForegroundColor Gray
    Write-Host "Company: $($response.company.name)" -ForegroundColor Gray
    Write-Host "Currency: $($response.company.currency)" -ForegroundColor Gray
    Write-Host "Role: $($response.user.role)" -ForegroundColor Gray
    $token = $response.token
    Write-Host "Token: $($token.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED - Signup failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 3: Login
Write-Host "Test 3: User Login" -ForegroundColor Yellow
$loginBody = @{
    email = $email
    password = $password
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    Write-Host "✅ PASSED - Login successful" -ForegroundColor Green
    Write-Host "Welcome: $($response.user.name)" -ForegroundColor Gray
    $token = $response.token
} catch {
    Write-Host "❌ FAILED - Login failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 4: Get Current User (Protected Route)
Write-Host "Test 4: Get Current User (Protected)" -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/me" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Protected route works" -ForegroundColor Green
    Write-Host "User: $($response.user.name)" -ForegroundColor Gray
    Write-Host "Email: $($response.user.email)" -ForegroundColor Gray
    Write-Host "Company: $($response.user.company.name)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED - Protected route failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 5: Invalid Login
Write-Host "Test 5: Invalid Login (Should Fail)" -ForegroundColor Yellow
$invalidLoginBody = @{
    email = $email
    password = "wrongpassword"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method Post -Body $invalidLoginBody -ContentType "application/json"
    Write-Host "❌ FAILED - Should have rejected invalid password" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Invalid login correctly rejected" -ForegroundColor Green
}
Write-Host ""

# Test 6: Protected Route Without Token
Write-Host "Test 6: Protected Route Without Token (Should Fail)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/me" -Method Get
    Write-Host "❌ FAILED - Should have required authentication" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Correctly requires authentication" -ForegroundColor Green
}
Write-Host ""

Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "🎉 All tests completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Test forgot-password endpoint (requires SMTP setup)" -ForegroundColor White
Write-Host "2. Use Postman collection for manual testing" -ForegroundColor White
Write-Host "3. Check database with 'npx prisma studio'" -ForegroundColor White
Write-Host ""
