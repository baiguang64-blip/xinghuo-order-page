$ErrorActionPreference = "Continue"

$RepoName = "xinghuo-order-page"
$RepoOwner = "baiguang64-blip"
$RepoFullName = "$RepoOwner/$RepoName"
$Description = "Xinghuo order page"

$GhExe = "gh"
try {
  Get-Command $GhExe -ErrorAction Stop | Out-Null
} catch {
  $GhPath = Join-Path ${env:ProgramFiles} "GitHub CLI\gh.exe"
  if (Test-Path -LiteralPath $GhPath) {
    $GhExe = $GhPath
  } else {
    throw "GitHub CLI was not found."
  }
}

if (-not (Test-Path -LiteralPath ".git")) {
  git init -b main
}

git config user.name $RepoOwner
git config user.email "baiguang64@gmail.com"

& $GhExe auth status 1>$null 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "Please finish GitHub login in the browser."
  & $GhExe auth login --hostname github.com --git-protocol https --web --scopes repo,workflow
}

git add index.html styles.css app.js README.md assets/cover-blue-tech.png deploy-pages.ps1
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  git commit -m "Deploy public order page"
}

$HasRepo = $true
& $GhExe repo view $RepoFullName 1>$null 2>$null
if ($LASTEXITCODE -ne 0) {
  $HasRepo = $false
}

if (-not $HasRepo) {
  & $GhExe repo create $RepoFullName --public --description $Description --source . --remote origin --push
} else {
  git remote get-url origin 1>$null 2>$null
  if ($LASTEXITCODE -eq 0) {
    git remote set-url origin "https://github.com/$RepoFullName.git"
  } else {
    git remote add origin "https://github.com/$RepoFullName.git"
  }
  git push -u origin main
}

& $GhExe api -X POST "repos/$RepoFullName/pages" -f source.branch=main -f source.path=/ 1>$null 2>$null
if ($LASTEXITCODE -ne 0) {
  & $GhExe api -X PUT "repos/$RepoFullName/pages" -f source.branch=main -f source.path=/ 1>$null
}

$Url = "https://$RepoOwner.github.io/$RepoName/"
Write-Host ""
Write-Host "GitHub Pages deployment requested."
Write-Host "Public URL:"
Write-Host $Url
Write-Host "The first deployment usually takes 1-3 minutes."
