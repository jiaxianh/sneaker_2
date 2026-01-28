#!/bin/bash

# 初始化 Git 仓库
cd "$(dirname "$0")"

# 如果 .git 目录存在但有问题，先删除
if [ -d .git ]; then
    echo "删除现有的 .git 目录..."
    rm -rf .git
fi

# 初始化 Git 仓库
echo "初始化 Git 仓库..."
git init

# 配置用户信息（如果还没有配置）
if ! git config user.name > /dev/null 2>&1; then
    echo "配置 Git 用户信息..."
    git config user.name "admin"
    git config user.email "admin@example.com"
fi

# 添加所有文件
echo "添加文件到暂存区..."
git add .

# 创建初始提交
echo "创建初始提交..."
git commit -m "Initial commit"

echo "Git 仓库初始化完成！"
echo ""
echo "如果要推送到远程仓库，请运行："
echo "  git remote add origin <远程仓库URL>"
echo "  git branch -M main"
echo "  git push -u origin main"
