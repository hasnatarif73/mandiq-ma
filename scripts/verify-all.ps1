# Runs every automated check and prints one summary.
# Needs running: Django (port 8000) and "npm run dev" (port 5173).
param([switch]$SkipE2E)

$root = Split-Path -Parent $PSScriptRoot
$py = Join-Path $root 'backend\.venv\Scripts\python.exe'
$results = [ordered]@{}

function Step($name, [scriptblock]$command) {
  Write-Host "`n=== $name ===" -ForegroundColor Yellow
  $global:LASTEXITCODE = 0
  & $command
  $results[$name] = ($LASTEXITCODE -eq 0)
}

# Both servers must be up, or half the checks would fail for the wrong reason
try {
  Invoke-RestMethod 'http://localhost:5173/api/v1/health/' | Out-Null
} catch {
  Write-Host 'Start Django (port 8000) and "npm run dev" (port 5173) first.' -ForegroundColor Red
  exit 1
}

Push-Location (Join-Path $root 'backend')
Step 'Backend tests (pytest)' { & $py -m pytest -q }
Step 'Django deployment check' { & $py manage.py check --deploy --settings=config.settings.production }
Pop-Location

Push-Location (Join-Path $root 'frontend')
Step 'Frontend tests (vitest)' { npm test }
Step 'Lint' { npm run lint }
Step 'Production build' { npm run build }

Push-Location (Join-Path $root 'backend')
& $py manage.py shell -c "from django.core.cache import caches; caches['throttle'].clear()"
Pop-Location
Step 'Contract check against live backend' { npm run check:api }

if (-not $SkipE2E) {
  $secure = Read-Host 'Password for e2e_admin (leave empty to skip the admin tests)' -AsSecureString
  $plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
  if ($plain) { $env:E2E_ADMIN_USER = 'e2e_admin'; $env:E2E_ADMIN_PASSWORD = $plain }
  Step 'Browser tests (Playwright, 3 screen sizes, includes accessibility)' { npx playwright test }
  Remove-Item Env:E2E_ADMIN_USER, Env:E2E_ADMIN_PASSWORD -ErrorAction SilentlyContinue
}
Pop-Location

Push-Location (Join-Path $root 'backend')
& $py manage.py shell -c "from apps.contact.models import ContactMessage as M; print('Removed leftover test messages:', M.objects.filter(name__startswith='E2E').delete()[0])"
Pop-Location

Write-Host "`n================ SUMMARY ================" -ForegroundColor Yellow
foreach ($name in $results.Keys) {
  if ($results[$name]) { Write-Host "  PASS  $name" -ForegroundColor Green }
  else { Write-Host "  FAIL  $name" -ForegroundColor Red }
}
