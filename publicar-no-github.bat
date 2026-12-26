@echo off
setlocal
title Publicar as ferramentas no GitHub
cd /d "%~dp0"
set "REPO=https://github.com/mcasalaspro/maurizio-tools.git"
where git >nul 2>nul
if errorlevel 1 (
  echo O Git nao esta instalado. Baixe em https://git-scm.com/download/win
  pause
  exit /b 1
)
for /d %%d in (*) do if exist "%%d\.git" (
  echo A pasta "%%d" tem uma pasta .git dentro. Apague essa .git e rode de novo.
  pause
  exit /b 1
)
if exist ".git" goto :enviar
echo Ligando esta pasta ao repositorio maurizio-tools...
git init -q
git symbolic-ref HEAD refs/heads/main
git remote add origin %REPO%
git fetch -q origin main
if errorlevel 1 (
  rmdir /s /q .git
  goto :erro
)
git reset -q --mixed origin/main
:enviar
git add -A
git diff --cached --quiet
if errorlevel 1 git commit -q -m "Atualiza as ferramentas"
git pull -q --rebase origin main
if errorlevel 1 goto :erro
git push -u origin main
if errorlevel 1 goto :erro
echo.
echo Pronto. Em 1 ou 2 minutos: https://mcasalaspro.github.io/maurizio-tools/
pause
exit /b 0
:erro
echo.
echo Nao deu certo. Copie a mensagem acima e me mande.
pause
exit /b 1
