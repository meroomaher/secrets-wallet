@echo off
setlocal
pushd "%~dp0" || exit /b 1
echo Auroras Vault - local Windows build
node -e "process.exit(process.platform==='win32' && process.arch==='x64' && process.versions.node.split('.')[0]==='24' ? 0 : 1)"
if errorlevel 1 (
  echo Install Node.js 24 LTS for Windows x64 from https://nodejs.org/ and try again.
  goto failed
)
call npm.cmd ci --ignore-scripts --include=dev
if errorlevel 1 goto failed
node node_modules\electron\install.js
if errorlevel 1 goto failed
call npm.cmd run build:local
if errorlevel 1 goto failed
echo Build complete. See dist for the installer, portable executable and checksums.
start "" explorer.exe "%CD%\dist"
popd
pause
exit /b 0
:failed
echo Build stopped. Review the error above. Do not use partial or older outputs.
popd
pause
exit /b 1
