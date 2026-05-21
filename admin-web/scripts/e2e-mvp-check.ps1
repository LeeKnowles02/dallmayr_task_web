# Dallmayr Admin MVP API smoke test (Phase 6)
$Base = "http://localhost:5000/api"
$failures = @()
$passed = 0

function Pass($msg) { Write-Host "[PASS] $msg" -ForegroundColor Green; $script:passed++ }
function Fail($msg) { Write-Host "[FAIL] $msg" -ForegroundColor Red; $script:failures += $msg }

function Invoke-Api {
  param(
    [string]$Method,
    [string]$Path,
    [hashtable]$Headers = @{},
    $Body = $null
  )
  $params = @{
    Uri     = "$Base$Path"
    Method  = $Method
    Headers = $Headers
  }
  if ($Body) {
    $params.Body = ($Body | ConvertTo-Json -Depth 6)
    $params.ContentType = "application/json"
  }
  return Invoke-WebRequest @params -UseBasicParsing
}

Write-Host "`n=== Phase 6 MVP API Checklist ===`n" -ForegroundColor Cyan

# 1. Admin login
try {
  $login = Invoke-Api POST "/auth/login" -Body @{ email = "admin@dallmayr.com"; password = "Admin@1234" }
  $loginBody = $login.Content | ConvertFrom-Json
  if ($loginBody.role -ne "Admin") { Fail "Admin login returned role $($loginBody.role)" }
  else { Pass "Admin login" }
  $adminToken = $loginBody.token
  $adminH = @{ Authorization = "Bearer $adminToken" }
} catch {
  Fail "Admin login: $($_.Exception.Message)"
  exit 1
}

# 2. GET /me
try {
  $me = Invoke-Api GET "/auth/me" -Headers $adminH
  $meBody = $me.Content | ConvertFrom-Json
  if ($meBody.role -ne "Admin") { Fail "/auth/me role" } else { Pass "GET /auth/me (Admin)" }
} catch { Fail "GET /auth/me: $($_.Exception.Message)" }

# 3. Dashboard
try {
  $dash = Invoke-Api GET "/dashboard" -Headers $adminH
  $d = $dash.Content | ConvertFrom-Json
  if ($null -eq $d.openTasks) { Fail "Dashboard missing openTasks" } else { Pass "GET /dashboard" }
} catch { Fail "GET /dashboard: $($_.Exception.Message)" }

# 4. Customers CRUD
$customerId = $null
try {
  $c = Invoke-Api POST "/customers" -Headers $adminH -Body @{
    name = "E2E Test Customer $(Get-Date -Format 'HHmmss')"
    location = "Test City"
  }
  $customerId = ($c.Content | ConvertFrom-Json).id
  Pass "POST /customers"
  Invoke-Api PUT "/customers/$customerId" -Headers $adminH -Body @{ name = "E2E Updated Customer" } | Out-Null
  Pass "PUT /customers/:id"
} catch { Fail "Customers CRUD: $($_.Exception.Message)" }

# 5. Machines CRUD
$machineId = $null
try {
  $m = Invoke-Api POST "/machines" -Headers $adminH -Body @{
    machineName = "E2E Machine"
    serialNumber = "E2E-$(Get-Random -Maximum 99999)"
    machineType = "Espresso Machine"
    customerId = $customerId
    isActive = $true
  }
  $machineId = ($m.Content | ConvertFrom-Json).id
  Pass "POST /machines"
} catch { Fail "Machines: $($_.Exception.Message)" }

# 6. Technicians
$techId = $null
$techEmail = "e2e.tech.$(Get-Random)@dallmayr.com"
try {
  $t = Invoke-Api POST "/users/technicians" -Headers $adminH -Body @{
    fullName = "E2E Technician"
    email = $techEmail
    password = "Tech@1234"
    phoneNumber = "0400000000"
  }
  $techId = ($t.Content | ConvertFrom-Json).id
  Pass "POST /users/technicians"
  Invoke-Api PATCH "/users/technicians/$techId/password" -Headers $adminH -Body @{ newPassword = "Tech@5678" } | Out-Null
  Pass "PATCH /users/technicians/:id/password"
} catch { Fail "Technicians: $($_.Exception.Message)" }

# 7. Technician login (API accepts; web blocks)
try {
  $techLogin = Invoke-Api POST "/auth/login" -Body @{ email = $techEmail; password = "Tech@5678" }
  $tl = $techLogin.Content | ConvertFrom-Json
  if ($tl.role -ne "Technician") { Fail "Technician login role" }
  else { Pass "Technician login (API, for Flutter)" }
  $techToken = $tl.token
  $techH = @{ Authorization = "Bearer $techToken" }
} catch { Fail "Technician login: $($_.Exception.Message)" }

# 8. Admin routes reject technician
try {
  Invoke-Api GET "/tasks" -Headers $techH | Out-Null
  Fail "Technician should get 403 on GET /tasks"
} catch {
  if ($_.Exception.Response.StatusCode.value__ -eq 403) { Pass "Technician blocked from GET /tasks (403)" }
  else { Fail "Technician GET /tasks: expected 403, got $($_.Exception.Message)" }
}

# 9. Tasks flow
$taskId = $null
try {
  $task = Invoke-Api POST "/tasks" -Headers $adminH -Body @{
    title = "E2E MVP Task"
    taskType = "Maintenance"
    priority = "High"
    status = "Assigned"
    technicianId = $techId
    customerId = $customerId
    machineId = $machineId
    dueDate = (Get-Date).AddDays(3).ToUniversalTime().ToString("o")
  }
  $taskId = ($task.Content | ConvertFrom-Json).id
  Pass "POST /tasks"
  $one = Invoke-Api GET "/tasks/$taskId" -Headers $adminH
  if (($one.Content | ConvertFrom-Json).title -ne "E2E MVP Task") { Fail "GET /tasks/:id data" }
  else { Pass "GET /tasks/:id" }
  $hist = Invoke-Api GET ("/tasks/$taskId/history?page=1" + '&limit=20') -Headers $adminH
  $h = $hist.Content | ConvertFrom-Json
  if (-not $h.data) { Fail "GET /tasks/:id/history paginated shape" }
  else { Pass "GET /tasks/:id/history (paginated)" }
  Invoke-Api GET "/tasks/$taskId/photos" -Headers $adminH | Out-Null
  Fail "Photos endpoint should be removed"
} catch {
  if ($_.Exception.Response.StatusCode.value__ -eq 404 -and $taskId) {
    Pass "GET /tasks/:id/photos returns 404 (removed)"
  } elseif (-not $taskId) {
    Fail "Tasks flow: $($_.Exception.Message)"
  }
}

# 10. Complete task with notes
try {
  $updated = Invoke-Api PUT "/tasks/$taskId" -Headers $adminH -Body @{
    status = "Completed"
    completionNotes = "E2E completed OK"
  }
  $u = $updated.Content | ConvertFrom-Json
  if ($u.status -ne "Completed" -or -not $u.completedAt) { Fail "Task completion lifecycle" }
  else { Pass "PUT /tasks/:id (Completed + notes)" }
} catch { Fail "Complete task: $($_.Exception.Message)" }

# 11. History list
try {
  $histList = Invoke-Api GET ('/tasks?status=Completed&limit=5') -Headers $adminH
  $hl = $histList.Content | ConvertFrom-Json
  if ($hl.data.Count -lt 1) { Fail "GET /tasks?status=Completed empty" }
  else { Pass "GET /tasks?status=Completed (history page)" }
} catch { Fail "History list: $($_.Exception.Message)" }

# 12. Technician my-tasks
try {
  $my = Invoke-Api GET "/tasks/my-tasks" -Headers $techH
  Pass "GET /tasks/my-tasks (technician)"
} catch { Fail "GET /tasks/my-tasks: $($_.Exception.Message)" }

# Cleanup
if ($customerId) {
  try { Invoke-Api DELETE "/customers/$customerId" -Headers $adminH | Out-Null } catch {}
}
if ($techId) {
  try {
    Invoke-Api PUT "/users/technicians/$techId" -Headers $adminH -Body @{ isActive = $false } | Out-Null
  } catch {}
}

Write-Host "`n=== Results: $passed passed, $($failures.Count) failed ===`n" -ForegroundColor Cyan
if ($failures.Count) {
  $failures | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
  exit 1
}
Write-Host "All API checks passed. Verify UI manually at http://localhost:4200" -ForegroundColor Green
