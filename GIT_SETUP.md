# Git 仓库初始化指南

由于系统权限限制，请按照以下步骤手动初始化 Git 仓库：

## 步骤 1: 初始化 Git 仓库

在终端中运行以下命令：

```bash
cd /Users/admin/Projects/playground/sneaker_2
git init
```

## 步骤 2: 配置 Git 用户信息（如果还没有配置）

```bash
git config user.name "你的名字"
git config user.email "你的邮箱"
```

或者全局配置：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

## 步骤 3: 添加所有文件到暂存区

```bash
git add .
```

## 步骤 4: 创建初始提交

```bash
git commit -m "Initial commit"
```

## 步骤 5: 添加远程仓库（可选）

如果你已经有远程仓库（如 GitHub、GitLab 等），可以添加：

```bash
git remote add origin <你的远程仓库URL>
git branch -M main
git push -u origin main
```

## 如果遇到权限问题

如果仍然遇到权限问题，可以尝试：

1. **清除扩展属性**：
```bash
xattr -rc /Users/admin/Projects/playground/sneaker_2
```

2. **检查目录权限**：
```bash
ls -la /Users/admin/Projects/playground/sneaker_2
```

3. **使用 sudo（不推荐，但可以尝试）**：
```bash
sudo git init
```

## 快速脚本

你也可以直接运行项目根目录下的 `init_git.sh` 脚本：

```bash
cd /Users/admin/Projects/playground/sneaker_2
./init_git.sh
```
