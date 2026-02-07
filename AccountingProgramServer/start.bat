@echo off

REM 设置环境变量，默认为 development
if "%NODE_ENV%"=="" set NODE_ENV=development

REM 根据环境加载对应的 .env 文件
if "%NODE_ENV%"=="production" (
    if exist .env.production (
        for /f "tokens=*" %%a in ('type .env.production ^| findstr /v "#"') do set %%a
    )
) else (
    if exist .env.development (
        for /f "tokens=*" %%a in ('type .env.development ^| findstr /v "#"') do set %%a
    )
)

REM 启动应用
node app.js
