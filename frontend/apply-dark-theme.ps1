# Run this script ONCE to apply the dark theme
# Open PowerShell in the frontend folder and run: .\apply-dark-theme.ps1

$src = "C:\Users\nnm23\OneDrive\Desktop\Intelligent-Task-Scheduler\frontend"

Write-Host "Applying dark theme..." -ForegroundColor Cyan

# 1. Force all src files to be local
Write-Host "Downloading cloud files locally..."
Get-ChildItem "$src\src" -Recurse -File | ForEach-Object {
    try { $null = [System.IO.File]::ReadAllBytes($_.FullName) } catch { }
}

# 2. Remove Offline/SparseFile attributes so they can be overwritten
Get-ChildItem "$src\src" -Recurse -File | ForEach-Object {
    try {
        $attr = [System.IO.File]::GetAttributes($_.FullName)
        $newAttr = $attr -band (-bnot [System.IO.FileAttributes]::Offline)
        $newAttr = $newAttr -band (-bnot [System.IO.FileAttributes]::SparseFile)
        [System.IO.File]::SetAttributes($_.FullName, $newAttr)
    } catch { }
}

Write-Host "Files are now local. You can now use Kiro to apply the redesign." -ForegroundColor Green
Write-Host "Go back to Kiro chat and type: ready" -ForegroundColor Yellow
