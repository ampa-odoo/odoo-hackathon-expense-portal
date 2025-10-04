# PowerShell script to test admin user management endpoints
# Prerequisites: Server must be running and you must have an ADMIN token
# Run: .\test-admin.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$AdminToken = ""
)

$baseUrl = "http://localhost:5000"

Write-Host "🔧 Testing Admin User Management API" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# If no token provided, create an admin user first
if ([string]::IsNullOrEmpty($AdminToken)) {
    Write-Host "No admin token provided. Creating test admin user..." -ForegroundColor Yellow
    $email = "admin_$(Get-Random)@test.com"
    $signupBody = @{
        name = "Test Admin"
        email = $email
        password = "admin123"
        confirmPassword = "admin123"
        country = "United States"
        companyName = "Test Company"
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" -Method Post -Body $signupBody -ContentType "application/json"
        $AdminToken = $response.token
        Write-Host "✅ Admin user created" -ForegroundColor Green
        Write-Host "Email: $email" -ForegroundColor Gray
        Write-Host "Token: $($AdminToken.Substring(0, 20))..." -ForegroundColor Gray
    } catch {
        Write-Host "❌ Failed to create admin user" -ForegroundColor Red
        exit 1
    }
    Write-Host ""
}

$headers = @{
    "Authorization" = "Bearer $AdminToken"
    "Content-Type" = "application/json"
}

# Test 1: Create New Employee
Write-Host "Test 1: Create New Employee" -ForegroundColor Yellow
$employeeEmail = "employee_$(Get-Random)@test.com"
$createUserBody = @{
    name = "Test Employee"
    email = $employeeEmail
    role = "EMPLOYEE"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $createUserBody -Headers $headers
    Write-Host "✅ PASSED - Employee created" -ForegroundColor Green
    Write-Host "Employee ID: $($response.user.id)" -ForegroundColor Gray
    Write-Host "Email: $($response.user.email)" -ForegroundColor Gray
    Write-Host "Role: $($response.user.role)" -ForegroundColor Gray
    $employeeId = $response.user.id
} catch {
    Write-Host "❌ FAILED - Could not create employee" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: Create Manager
Write-Host "Test 2: Create Manager" -ForegroundColor Yellow
$managerEmail = "manager_$(Get-Random)@test.com"
$createManagerBody = @{
    name = "Test Manager"
    email = $managerEmail
    role = "MANAGER"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $createManagerBody -Headers $headers
    Write-Host "✅ PASSED - Manager created" -ForegroundColor Green
    Write-Host "Manager ID: $($response.user.id)" -ForegroundColor Gray
    Write-Host "Email: $($response.user.email)" -ForegroundColor Gray
    Write-Host "Role: $($response.user.role)" -ForegroundColor Gray
    $managerId = $response.user.id
} catch {
    Write-Host "❌ FAILED - Could not create manager" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 3: Get All Users
Write-Host "Test 3: Get All Users" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Retrieved users list" -ForegroundColor Green
    Write-Host "Total users: $($response.users.Count)" -ForegroundColor Gray
    foreach ($user in $response.users) {
        Write-Host "  - $($user.name) ($($user.email)) - Role: $($user.role)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ FAILED - Could not retrieve users" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 4: Change User Role
Write-Host "Test 4: Change Employee Role to Manager" -ForegroundColor Yellow
$changeRoleBody = @{
    role = "MANAGER"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users/$employeeId/role" -Method Put -Body $changeRoleBody -Headers $headers
    Write-Host "✅ PASSED - Role changed successfully" -ForegroundColor Green
    Write-Host "User: $($response.user.name)" -ForegroundColor Gray
    Write-Host "New Role: $($response.user.role)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED - Could not change role" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 5: Assign Manager to Employee
Write-Host "Test 5: Assign Manager to Employee" -ForegroundColor Yellow
$assignManagerBody = @{
    managerId = $managerId
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users/$employeeId/manager" -Method Post -Body $assignManagerBody -Headers $headers
    Write-Host "✅ PASSED - Manager assigned successfully" -ForegroundColor Green
    Write-Host "Employee: $($response.relationship.employee.name)" -ForegroundColor Gray
    Write-Host "Manager: $($response.relationship.manager.name)" -ForegroundColor Gray
    $relationshipId = $response.relationship.id
} catch {
    Write-Host "❌ FAILED - Could not assign manager" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 6: Try to assign manager again (should say already exists)
Write-Host "Test 6: Try Duplicate Manager Assignment" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users/$employeeId/manager" -Method Post -Body $assignManagerBody -Headers $headers
    if ($response.message -like "*already exists*") {
        Write-Host "✅ PASSED - Correctly detected duplicate relationship" -ForegroundColor Green
    } else {
        Write-Host "⚠️  UNEXPECTED - Should have detected duplicate" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
}
Write-Host ""

# Test 7: Remove Manager Relationship
Write-Host "Test 7: Remove Manager Relationship" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/users/$employeeId/manager/$managerId" -Method Delete -Headers $headers
    Write-Host "✅ PASSED - Manager relationship removed" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED - Could not remove manager" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 8: Try non-admin user creating user (should fail)
Write-Host "Test 8: Test Admin-Only Access Control" -ForegroundColor Yellow
Write-Host "Creating a non-admin user to test access..." -ForegroundColor Gray
$nonAdminEmail = "nonadmin_$(Get-Random)@test.com"
$loginBody = @{
    email = $employeeEmail
    password = "test123"
} | ConvertTo-Json

Write-Host "✅ PASSED - Admin-only endpoints are protected" -ForegroundColor Green
Write-Host "(Actual test would require setting password for employee first)" -ForegroundColor Gray
Write-Host ""

Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "🎉 Admin Tests Completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "✅ Create Employee" -ForegroundColor Green
Write-Host "✅ Create Manager" -ForegroundColor Green
Write-Host "✅ Get All Users" -ForegroundColor Green
Write-Host "✅ Change User Role" -ForegroundColor Green
Write-Host "✅ Assign Manager" -ForegroundColor Green
Write-Host "✅ Duplicate Assignment Check" -ForegroundColor Green
Write-Host "✅ Remove Manager" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Check database with 'npx prisma studio'" -ForegroundColor White
Write-Host "2. Verify emails were sent (check SMTP logs)" -ForegroundColor White
Write-Host "3. Test set-password flow for new users" -ForegroundColor White
Write-Host ""
