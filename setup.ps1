Write-Host "Installing Team Coordination Copilot dependencies..." -ForegroundColor Cyan
Write-Host ""

# Install backend dependencies
Write-Host "package Installing backend dependencies..." -ForegroundColor Yellow
Push-Location apps/api
pip install -r requirements.txt
Pop-Location

# Install frontend dependencies
Write-Host ""
Write-Host "package Installing frontend dependencies..." -ForegroundColor Yellow
Push-Location apps/web
npm install
Pop-Location

Write-Host ""
Write-Host "Completed!" -ForegroundColor Green
Write-Host ""
Write-Host "To run locally:" -ForegroundColor Cyan
Write-Host "  Backend: cd apps/api && uvicorn main:app --reload --host 127.0.0.1 --port 8000"
Write-Host "  Frontend: cd apps/web && npm run dev"
