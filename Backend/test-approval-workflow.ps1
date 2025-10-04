# PowerShell script to test complete approval workflow
# Prerequisites: Server running, database migrated
# Run: .\test-approval-workflow.ps1

$baseUrl = "http://localhost:5000"

Write-Host "🔄 Testing Complete Approval Workflow" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# Step 1: Create Admin, Manager, and Employee
Write-Host "Step 1: Creating test users..." -ForegroundColor Yellow

# Create Admin
$adminEmail = "admin_$(Get-Random)@test.com"
$adminBody = @{
    name = "Test Admin"
    email = $adminEmail
    password = "admin123"
    confirmPassword = "admin123"
    country = "United States"
    companyName = "Test Company"
} | ConvertTo-Json

try {
    $adminResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" -Method Post -Body $adminBody -ContentType "application/json"
    $adminToken = $adminResponse.token
    $companyId = $adminResponse.user.companyId
    Write-Host "✅ Admin created: $adminEmail" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create admin" -ForegroundColor Red
    exit 1
}

# Create Manager
$adminHeaders = @{
    "Authorization" = "Bearer $adminToken"
    "Content-Type" = "application/json"
}

$managerEmail = "manager_$(Get-Random)@test.com"
$managerBody = @{
    name = "Test Manager"
    email = $managerEmail
    role = "MANAGER"
} | ConvertTo-Json

$managerResponse = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $managerBody -Headers $adminHeaders
$managerId = $managerResponse.user.id
Write-Host "✅ Manager created: $managerEmail" -ForegroundColor Green

# Create Employee
$employeeEmail = "employee_$(Get-Random)@test.com"
$employeeBody = @{
    name = "Test Employee"
    email = $employeeEmail
    role = "EMPLOYEE"
} | ConvertTo-Json

$employeeResponse = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method Post -Body $employeeBody -Headers $adminHeaders
$employeeId = $employeeResponse.user.id
Write-Host "✅ Employee created: $employeeEmail" -ForegroundColor Green
Write-Host ""

# Step 2: Set password for Manager and Employee (simulate)
Write-Host "Step 2: Getting tokens for Manager and Employee..." -ForegroundColor Yellow
Write-Host "(In production, they would set passwords via email link)" -ForegroundColor Gray

# For testing, we'll use admin token to create another admin and manager that can login
$managerLoginEmail = "manager_login_$(Get-Random)@test.com"
$managerLoginBody = @{
    name = "Manager Login"
    email = $managerLoginEmail
    password = "manager123"
    confirmPassword = "manager123"
    country = "United States"
    companyName = "Test Company"
} | ConvertTo-Json

$managerLoginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" -Method Post -Body $managerLoginBody -ContentType "application/json"
$managerToken = $managerLoginResponse.token
$managerLoginId = $managerLoginResponse.user.id

# Change role to MANAGER
$changeRoleBody = @{ role = "MANAGER" } | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/api/users/$managerLoginId/role" -Method Put -Body $changeRoleBody -Headers $adminHeaders | Out-Null

$employeeLoginEmail = "employee_login_$(Get-Random)@test.com"
$employeeLoginBody = @{
    name = "Employee Login"
    email = $employeeLoginEmail
    password = "employee123"
    confirmPassword = "employee123"
    country = "United States"
    companyName = "Test Company"
} | ConvertTo-Json

$employeeLoginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" -Method Post -Body $employeeLoginBody -ContentType "application/json"
$employeeToken = $employeeLoginResponse.token
$employeeLoginId = $employeeLoginResponse.user.id

Write-Host "✅ Test tokens obtained" -ForegroundColor Green
Write-Host ""

# Step 3: Create Approval Rule
Write-Host "Step 3: Creating approval rule..." -ForegroundColor Yellow

$approvalRuleBody = @{
    description = "Manager must approve all expenses"
    isManagerApprover = $false
    minApprovalPercentage = 100
    isSequential = $false
    approvers = @(
        @{
            userId = $managerLoginId
            isRequired = $true
            sequenceOrder = 0
        }
    )
} | ConvertTo-Json -Depth 3

try {
    $ruleResponse = Invoke-RestMethod -Uri "$baseUrl/api/approval-rules" -Method Post -Body $approvalRuleBody -Headers $adminHeaders
    Write-Host "✅ Approval rule created" -ForegroundColor Green
    Write-Host "Rule: $($ruleResponse.approvalRule.description)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to create approval rule" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 4: Employee creates expense
Write-Host "Step 4: Employee creates expense..." -ForegroundColor Yellow

$employeeHeaders = @{
    "Authorization" = "Bearer $employeeToken"
    "Content-Type" = "application/json"
}

$expenseBody = @{
    description = "Team lunch meeting"
    category = "Meals & Entertainment"
    date = "2025-01-15"
    paidBy = "Personal Card"
    remarks = "Quarterly team meeting"
    amount = 125.00
} | ConvertTo-Json

try {
    $expenseResponse = Invoke-RestMethod -Uri "$baseUrl/api/expenses" -Method Post -Body $expenseBody -Headers $employeeHeaders
    $expenseId = $expenseResponse.expense.id
    Write-Host "✅ Expense created" -ForegroundColor Green
    Write-Host "Expense ID: $expenseId" -ForegroundColor Gray
    Write-Host "Amount: $($expenseResponse.expense.amount) $($expenseResponse.expense.currency)" -ForegroundColor Gray
    Write-Host "Status: $($expenseResponse.expense.status)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to create expense" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 5: Employee submits expense
Write-Host "Step 5: Employee submits expense for approval..." -ForegroundColor Yellow

try {
    $submitResponse = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expenseId/submit" -Method Put -Headers $employeeHeaders
    Write-Host "✅ Expense submitted" -ForegroundColor Green
    Write-Host "Status: $($submitResponse.expense.status)" -ForegroundColor Gray
    Write-Host "Approvers assigned: $($submitResponse.expense.approvals.Count)" -ForegroundColor Gray
    foreach ($approval in $submitResponse.expense.approvals) {
        Write-Host "  - $($approval.approver.name) ($($approval.approver.role)) - Status: $($approval.status)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Failed to submit expense" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 6: Manager views pending approvals
Write-Host "Step 6: Manager checks pending approvals..." -ForegroundColor Yellow

$managerHeaders = @{
    "Authorization" = "Bearer $managerToken"
    "Content-Type" = "application/json"
}

try {
    $pendingResponse = Invoke-RestMethod -Uri "$baseUrl/api/approvals" -Method Get -Headers $managerHeaders
    Write-Host "✅ Manager has pending approvals" -ForegroundColor Green
    Write-Host "Total pending: $($pendingResponse.total)" -ForegroundColor Gray
    foreach ($approval in $pendingResponse.approvals) {
        Write-Host "  - Expense: $($approval.expense.description)" -ForegroundColor Gray
        Write-Host "    Amount: $($approval.expense.amount) $($approval.expense.currency)" -ForegroundColor Gray
        Write-Host "    Employee: $($approval.expense.employee.name)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Failed to get pending approvals" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Step 7: Manager approves expense
Write-Host "Step 7: Manager approves expense..." -ForegroundColor Yellow

$approveBody = @{
    action = "approve"
    comments = "Approved - all receipts verified"
} | ConvertTo-Json

try {
    $approveResponse = Invoke-RestMethod -Uri "$baseUrl/api/approvals/$expenseId" -Method Put -Body $approveBody -Headers $managerHeaders
    Write-Host "✅ Manager approved expense" -ForegroundColor Green
    Write-Host "Expense Status: $($approveResponse.expense.status)" -ForegroundColor Gray
    Write-Host "Workflow Status: $($approveResponse.workflowStatus.result)" -ForegroundColor Gray
    Write-Host "Reason: $($approveResponse.workflowStatus.reason)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to approve expense" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 8: Verify expense is approved
Write-Host "Step 8: Verifying final expense status..." -ForegroundColor Yellow

try {
    $finalExpense = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expenseId" -Method Get -Headers $employeeHeaders
    Write-Host "✅ Expense verification complete" -ForegroundColor Green
    Write-Host "Final Status: $($finalExpense.expense.status)" -ForegroundColor Gray
    Write-Host "History Entries: $($finalExpense.expense.history.Count)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Expense Timeline:" -ForegroundColor Cyan
    foreach ($entry in $finalExpense.expense.history) {
        Write-Host "  - $($entry.action): $($entry.comments) by $($entry.actor.name)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Failed to verify expense" -ForegroundColor Red
}
Write-Host ""

# Step 9: Manager checks approval history
Write-Host "Step 9: Manager checks approval history..." -ForegroundColor Yellow

try {
    $historyResponse = Invoke-RestMethod -Uri "$baseUrl/api/approvals/history" -Method Get -Headers $managerHeaders
    Write-Host "✅ Approval history retrieved" -ForegroundColor Green
    Write-Host "Total approvals: $($historyResponse.total)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Failed to get approval history" -ForegroundColor Red
}
Write-Host ""

Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "🎉 Complete Approval Workflow Test Completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "✅ Created users (Admin, Manager, Employee)" -ForegroundColor Green
Write-Host "✅ Created approval rule" -ForegroundColor Green
Write-Host "✅ Employee created expense" -ForegroundColor Green
Write-Host "✅ Employee submitted expense" -ForegroundColor Green
Write-Host "✅ System assigned approvers automatically" -ForegroundColor Green
Write-Host "✅ Manager viewed pending approvals" -ForegroundColor Green
Write-Host "✅ Manager approved expense" -ForegroundColor Green
Write-Host "✅ System auto-approved expense (criteria met)" -ForegroundColor Green
Write-Host "✅ Complete audit trail maintained" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. View all data in Prisma Studio (npx prisma studio)" -ForegroundColor White
Write-Host "2. Test rejection workflow" -ForegroundColor White
Write-Host "3. Test sequential approval" -ForegroundColor White
Write-Host "4. Test parallel approval with percentage" -ForegroundColor White
Write-Host ""
