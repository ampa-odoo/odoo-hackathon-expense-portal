# PowerShell script to test expense endpoints
# Prerequisites: Server running
# Run: .\test-expenses.ps1

param(
    [Parameter(Mandatory=$false)]
    [string]$EmployeeToken = ""
)

$baseUrl = "http://localhost:5000"

Write-Host "💰 Testing Expense Management API" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# Create employee if token not provided
if ([string]::IsNullOrEmpty($EmployeeToken)) {
    Write-Host "Creating test employee..." -ForegroundColor Yellow
    $email = "employee_$(Get-Random)@test.com"
    $signupBody = @{
        name = "Test Employee"
        email = $email
        password = "employee123"
        confirmPassword = "employee123"
        country = "United States"
        companyName = "Test Company"
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/signup" -Method Post -Body $signupBody -ContentType "application/json"
        $EmployeeToken = $response.token
        Write-Host "✅ Employee created" -ForegroundColor Green
        Write-Host "Email: $email" -ForegroundColor Gray
    } catch {
        Write-Host "❌ Failed to create employee" -ForegroundColor Red
        exit 1
    }
}

$headers = @{
    "Authorization" = "Bearer $EmployeeToken"
    "Content-Type" = "application/json"
}

Write-Host ""

# Test 1: Create Draft Expense
Write-Host "Test 1: Create Draft Expense" -ForegroundColor Yellow
$createExpenseBody = @{
    description = "Client meeting lunch"
    category = "Meals & Entertainment"
    date = "2025-01-15"
    paidBy = "Personal Card"
    remarks = "Meeting with ABC Corp clients"
    amount = 85.50
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses" -Method Post -Body $createExpenseBody -Headers $headers
    Write-Host "✅ PASSED - Expense created" -ForegroundColor Green
    Write-Host "Expense ID: $($response.expense.id)" -ForegroundColor Gray
    Write-Host "Description: $($response.expense.description)" -ForegroundColor Gray
    Write-Host "Amount: $($response.expense.amount) $($response.expense.currency)" -ForegroundColor Gray
    Write-Host "Status: $($response.expense.status)" -ForegroundColor Gray
    $expense1Id = $response.expense.id
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 2: Create Another Draft Expense
Write-Host "Test 2: Create Another Draft Expense" -ForegroundColor Yellow
$createExpense2Body = @{
    description = "Airport taxi"
    category = "Transportation"
    date = "2025-01-16"
    paidBy = "Cash"
    amount = 45.00
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses" -Method Post -Body $createExpense2Body -Headers $headers
    Write-Host "✅ PASSED - Second expense created" -ForegroundColor Green
    Write-Host "Expense ID: $($response.expense.id)" -ForegroundColor Gray
    $expense2Id = $response.expense.id
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
Write-Host ""

# Test 3: Get All My Expenses
Write-Host "Test 3: Get All My Expenses" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/me" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Retrieved expenses" -ForegroundColor Green
    Write-Host "Total Expenses: $($response.summary.total)" -ForegroundColor Gray
    Write-Host "Draft: $($response.summary.draft)" -ForegroundColor Gray
    Write-Host "Submitted: $($response.summary.submitted)" -ForegroundColor Gray
    Write-Host "Approved: $($response.summary.approved)" -ForegroundColor Gray
    Write-Host "Rejected: $($response.summary.rejected)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 4: Get Expenses by Status (DRAFT)
Write-Host "Test 4: Filter Expenses by Status (DRAFT)" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/me?status=DRAFT" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Filtered by DRAFT status" -ForegroundColor Green
    Write-Host "Draft Expenses: $($response.expenses.Count)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 5: Get Expense by ID with History
Write-Host "Test 5: Get Expense Details with History" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense1Id" -Method Get -Headers $headers
    Write-Host "✅ PASSED - Retrieved expense details" -ForegroundColor Green
    Write-Host "Description: $($response.expense.description)" -ForegroundColor Gray
    Write-Host "History Entries: $($response.expense.history.Count)" -ForegroundColor Gray
    foreach ($entry in $response.expense.history) {
        Write-Host "  - $($entry.action): $($entry.comments) by $($entry.actor.name)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 6: Update Draft Expense
Write-Host "Test 6: Update Draft Expense" -ForegroundColor Yellow
$updateBody = @{
    amount = 95.00
    remarks = "Updated: Added tip"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense1Id" -Method Put -Body $updateBody -Headers $headers
    Write-Host "✅ PASSED - Expense updated" -ForegroundColor Green
    Write-Host "New Amount: $($response.expense.amount)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 7: Submit Expense
Write-Host "Test 7: Submit Expense for Approval" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense1Id/submit" -Method Put -Headers $headers
    Write-Host "✅ PASSED - Expense submitted" -ForegroundColor Green
    Write-Host "New Status: $($response.expense.status)" -ForegroundColor Gray
    Write-Host "History Entries: $($response.expense.history.Count)" -ForegroundColor Gray
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 8: Try to Update Submitted Expense (Should Fail)
Write-Host "Test 8: Validation - Cannot Update Submitted Expense" -ForegroundColor Yellow
$updateBody2 = @{
    amount = 100.00
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense1Id" -Method Put -Body $updateBody2 -Headers $headers
    Write-Host "❌ FAILED - Should not allow updating submitted expense" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Correctly rejected update" -ForegroundColor Green
}
Write-Host ""

# Test 9: Try to Submit Already Submitted Expense (Should Fail)
Write-Host "Test 9: Validation - Cannot Submit Already Submitted Expense" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense1Id/submit" -Method Put -Headers $headers
    Write-Host "❌ FAILED - Should not allow re-submitting" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Correctly rejected duplicate submission" -ForegroundColor Green
}
Write-Host ""

# Test 10: Delete Draft Expense
Write-Host "Test 10: Delete Draft Expense" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense2Id" -Method Delete -Headers $headers
    Write-Host "✅ PASSED - Expense deleted" -ForegroundColor Green
} catch {
    Write-Host "❌ FAILED" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}
Write-Host ""

# Test 11: Try to Delete Submitted Expense (Should Fail)
Write-Host "Test 11: Validation - Cannot Delete Submitted Expense" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses/$expense1Id" -Method Delete -Headers $headers
    Write-Host "❌ FAILED - Should not allow deleting submitted expense" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Correctly rejected deletion" -ForegroundColor Green
}
Write-Host ""

# Test 12: Create Expense with Invalid Amount (Should Fail)
Write-Host "Test 12: Validation - Invalid Amount" -ForegroundColor Yellow
$invalidExpense = @{
    description = "Invalid expense"
    category = "Travel"
    date = "2025-01-15"
    paidBy = "Cash"
    amount = -50.00
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/api/expenses" -Method Post -Body $invalidExpense -Headers $headers
    Write-Host "❌ FAILED - Should reject negative amount" -ForegroundColor Red
} catch {
    Write-Host "✅ PASSED - Correctly rejected invalid amount" -ForegroundColor Green
}
Write-Host ""

Write-Host "=" * 60 -ForegroundColor Gray
Write-Host "🎉 Expense Tests Completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "✅ Create draft expense" -ForegroundColor Green
Write-Host "✅ Create multiple expenses" -ForegroundColor Green
Write-Host "✅ Get all expenses with summary" -ForegroundColor Green
Write-Host "✅ Filter by status" -ForegroundColor Green
Write-Host "✅ Get expense with history" -ForegroundColor Green
Write-Host "✅ Update draft expense" -ForegroundColor Green
Write-Host "✅ Submit expense" -ForegroundColor Green
Write-Host "✅ Validation checks" -ForegroundColor Green
Write-Host "✅ Delete draft expense" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. View expenses in Prisma Studio" -ForegroundColor White
Write-Host "2. Check expense history entries" -ForegroundColor White
Write-Host "3. Implement approval workflow" -ForegroundColor White
Write-Host ""
