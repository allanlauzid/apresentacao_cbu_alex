@echo off
title Apresentacao CBU 2026 - servidor local
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor\servidor.ps1"
if errorlevel 1 pause
