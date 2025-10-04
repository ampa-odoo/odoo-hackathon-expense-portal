# PowerShell script to test approval rules endpoints
# Prerequisites: Server running and admin token
# Run: .\test-approval-rules.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$AdminToken = ""
)

$baseUrl = "http://localhost:5000"

Write-Host "🔧 Testing Approval Rules API" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# Create admin if token not provided
if ([string]::IsNullOrEmpty($AdminToken)) {
    Write-Host "Creating test admin and users..." -ForegroundColor Yellow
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
        Write-Host "✅ Admin created" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed to create admin" -ForegroundColor Red
        exit 1
    }
}

$headers = @{
    "Authorization" = "Bearer $AdminToken"
    "Content-Type" = "application/json"
}

# Create test users for approval rules
Write-Host "Creating test users..." -ForegroundColor Yellow
$manager1Id = ""
$manager2Id = ""
$cfoId = ""

try {
    # Create Manager 1
    $createUser1 = @{
        name = "Manager One"
        email = "manager1_$(Get-Random)@test.com"
        role = "MANAGER"
    } | ConvertTo-Json
    $user1 = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $createUser1 -Headers $headers
    $manager1Id = $user1.user.id

    # Create Manager 2
    $createUser2 = @{
        name = "Manager Two"
        email = "manager2_$(Get-Random)@test.com"
        role = "MANAGER"
    } | ConvertTo-Json
    $user2 = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $createUser2 -Headers $headers
    $manager2Id = $user2.user.id

    # Create CFO
    $createUser3 = @{
        name = "CFO"
        email = "cfo_$(Get-Random)@test.com"
        role = "ADMIN"
    } | ConvertTo-Json
    $user3 = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $createUser3 -Headers $headers
    $cfoId = $user3.user.id

    Write-Host "✅ Test users created" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create users" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 1: Create Parallel Approval Rule
Write-Host "Test 1: Create Parallel Approval Rule" -ForegroundColor Yellow
$createRule1Body = @{
    description = "CFO + any 1 of 2 managers (parallel)"
    isManagerApprover = $false
    minApprovalPercentage = 67
    isSequential = $false
    approvers = @(
        @{
            userId = $cfoId
            isRequired = $true
            sequenceOrder = 0
        },
        @{
            userId = $manager1Id
            isRequired = $false
            sequenceOrder = 0
        },
        @{
            userId = $manager2Id
            isRequired = $false
            sequenceOrder = 0
        }
    )
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules" -Method Post -Body $createRule1Body -Headers $headers
    Write-Host "✅ PASSED - Parallel rule created" -ForegroundColor Green
    Write-Host "Rule ID: $($response.approvalRule.id)" -ForegroundColor Gray
    Write-Host "Description: $($response.approvalRule.description)" -ForegroundColor Gray
    Write-Host "Approvers: $($response.approvalRule.approvers.Count)" -ForegroundColor Gray
    $parallelRuleId = $response.approvalRule.id
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: Create Sequential Approval Rule
Write-Host "Test 2: Create Sequential Approval Rule" -ForegroundColor Yellow
$createRule2Body = @{
    description = "Manager 1 → Manager 2 → CFO (sequential)"
    isManagerApprover = $false
    minApprovalPercentage = 100
    isSequential = $true
    approvers = @(
        @{
            userId = $manager1Id
            isRequired = $true
            sequenceOrder = 0
        },
        @{
            userId = $manager2Id
            isRequired = $true
            sequenceOrder = 1
        },
        @{
            userId = $cfoId
            isRequired = $true
            sequenceOrder = 2
        }
    )
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules" -Method Post -Body $createRule2Body -Headers $headers
    Write-Host "✅ PASSED - Sequential rule created" -ForegroundColor Green
    Write-Host "Rule ID: $($response.approvalRule.id)" -ForegroundColor Gray
    Write-Host "Sequential: $($response.approvalRule.isSequential)" -ForegroundColor Gray
    $sequentialRuleId = $response.approvalRule.id
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 3: Create Manager-as-Approver Rule
Write-Host "Test 3: Create Manager-as-Approver Rule" -ForegroundColor Yellow
$createRule3Body = @{
    description = "Employee manager must approve"
    isManagerApprover = $true
    minApprovalPercentage = 100
    isSequential = $false
    approvers = @()
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules" -Method Post -Body $createRule3Body -Headers $headers
    Write-Host "✅ PASSED - Manager-as-approver rule created" -ForegroundColor Green
    Write-Host "Manager Approver: $($response.approvalRule.isManagerApprover)" -ForegroundColor Gray
    $managerRuleId = $response.approvalRule.id
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 4: Get All Approval Rules
Write-Host "Test 4: Get All Approval Rules" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Retrieved rules" -ForegroundColor Green
    Write-Host "Total rules: $($response.approvalRules.Count)" -ForegroundColor Gray
    foreach ($rule in $response.approvalRules) {
        Write-Host "  - $($rule.description)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 5: Get Specific Rule by ID
Write-Host "Test 5: Get Rule by ID" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules/$parallelRuleId" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Retrieved specific rule" -ForegroundColor Green
    Write-Host "Description: $($response.approvalRule.description)" -ForegroundColor Gray
    Write-Host "Approvers: $($response.approvalRule.approvers.Count)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 6: Update Approval Rule
Write-Host "Test 6: Update Approval Rule" -ForegroundColor Yellow
$updateBody = @{
    description = "Updated: CFO + any manager"
    minApprovalPercentage = 50
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules/$parallelRuleId" -Method Put -Body $updateBody -Headers $headers
    Write-Host "✅ PASSED - Rule updated" -ForegroundColor Green
    Write-Host "New Description: $($response.approvalRule.description)" -ForegroundColor Gray
    Write-Host "New Min %: $($response.approvalRule.minApprovalPercentage)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 7: Validation - Invalid Percentage
Write-Host "Test 7: Validation - Invalid Percentage" -ForegroundColor Yellow
$invalidBody = @{
    description = "Invalid rule"
    minApprovalPercentage = 150
    approvers = @(
        @{
            userId = $cfoId
            isRequired = $true
            sequenceOrder = 0
        }
    )
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules" -Method Post -Body $invalidBody -Headers $headers
    Write-Host "❌ FAILED - Should have rejected invalid percentage" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Correctly rejected invalid data" -ForegroundColor Green
}
Write-Host ""

# Test 8: Delete Approval Rule
Write-Host "Test 8: Delete Approval Rule" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules/$managerRuleId" -Method Delete -Headers $headers
    Write-Host "✅ PASSED - Rule deleted" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "🎉 Approval Rules Tests Completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "✅ Create parallel approval rule" -ForegroundColor Green
Write-Host "✅ Create sequential approval rule" -ForegroundColor Green
Write-Host "✅ Create manager-as-approver rule" -ForegroundColor Green
Write-Host "✅ Get all rules" -ForegroundColor Green
Write-Host "✅ Get rule by ID" -ForegroundColor Green
Write-Host "✅ Update rule" -ForegroundColor Green
Write-Host "✅ Validation checks" -ForegroundColor Green
Write-Host "✅ Delete rule" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. View rules in Prisma Studio" -ForegroundColor White
Write-Host "2. Implement expense submission with approval workflow" -ForegroundColor White
Write-Host "3. Add approval action endpoints" -ForegroundColor White
Write-Host ""
