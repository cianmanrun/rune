@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:18643/"
python server.py 18643
