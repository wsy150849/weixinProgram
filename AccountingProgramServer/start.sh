#!/bin/bash

# 设置环境变量
export NODE_ENV=${NODE_ENV:-development}

# 根据环境加载对应的 .env 文件
if [ "$NODE_ENV" = "production" ]; then
    if [ -f ".env.production" ]; then
        export $(cat .env.production | grep -v '^#' | xargs)
    fi
else
    if [ -f ".env.development" ]; then
        export $(cat .env.development | grep -v '^#' | xargs)
    fi
fi

# 启动应用
node app.js
