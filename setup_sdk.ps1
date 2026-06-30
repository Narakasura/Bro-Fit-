# setup_sdk.ps1
# Automates downloading, extracting, and configuring Flutter SDK on Windows.

$DownloadUrl = "https://storage.googleapis.com/flutter_infra_release/releases/stable/windows/flutter_windows_3.24.0-stable.zip"
$ZipPath = "D:\flutter_sdk.zip"
$ExtractPath = "D:\"
$FlutterBin = "D:\flutter\bin"

# 1. Download Flutter SDK if not already downloaded/extracted
if (Test-Path "D:\flutter\bin\flutter.bat") {
    Write-Host "Flutter SDK is already installed at D:\flutter." -ForegroundColor Green
} else {
    Write-Host "Downloading Flutter SDK (approx 950MB) from $DownloadUrl..." -ForegroundColor Cyan
    if (Test-Path $ZipPath) {
        Write-Host "Found existing download zip. Skipping download." -ForegroundColor Yellow
    } else {
        # Use curl.exe if available as it is faster and doesn't load whole file in memory
        if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
            Write-Host "Downloading via curl.exe..."
            curl.exe -L -o $ZipPath $DownloadUrl
        } else {
            Write-Host "Downloading via Start-BitsTransfer..."
            Start-BitsTransfer -Source $DownloadUrl -Destination $ZipPath
        }
    }

    Write-Host "Extracting archive to $ExtractPath (this may take a few minutes)..." -ForegroundColor Cyan
    # Use Expand-Archive
    Expand-Archive -Path $ZipPath -DestinationPath $ExtractPath -Force

    Write-Host "Cleaning up zip file..." -ForegroundColor Cyan
    Remove-Item $ZipPath -Force
    Write-Host "Extraction completed successfully." -ForegroundColor Green
}

# 2. Add Flutter Bin to User PATH if not already present
Write-Host "Checking Environment PATH..." -ForegroundColor Cyan
$UserPath = [System.Environment]::GetEnvironmentVariable("Path", "User")
if ($UserPath -split ';' -contains $FlutterBin) {
    Write-Host "D:\flutter\bin is already in User PATH." -ForegroundColor Green
} else {
    Write-Host "Adding D:\flutter\bin to User PATH..." -ForegroundColor Cyan
    [System.Environment]::SetEnvironmentVariable("Path", $UserPath + ";" + $FlutterBin, "User")
    Write-Host "Successfully added D:\flutter\bin to PATH. Please reload shell environment to apply changes." -ForegroundColor Green
}

# 3. Reload current session path
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","User") + ";" + [System.Environment]::GetEnvironmentVariable("Path","Machine")

# 4. Verify installation
Write-Host "Verifying flutter version..." -ForegroundColor Cyan
& flutter --version
