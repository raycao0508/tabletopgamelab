# Tabletop Game Lab · 桌游实验室

学校社团桌游网站：桌游列表 + 账号注册/登录 + 管理员后台 + 联机游戏。
技术栈：**Cloudflare Pages（静态托管）+ Pages Functions（API）+ D1（SQLite 数据库）**，免费额度足够社团使用，并支持绑定自定义域名（如 `tabletopgamelab.io`）。

## 目录结构

```
tabletopgamelab/
├── site/                         # 静态前端（Pages 输出目录）
│   ├── index.html                # 首页：桌游列表
│   ├── login.html / register.html / account.html / admin.html
│   ├── assets/site.css, site.js  # 公共样式与脚本
│   └── games/flip7/index.html    # Flip 7 · 清澜版（含 MQTT 联机）
├── functions/                    # Cloudflare Pages Functions API
│   ├── _lib/auth.js              # 密码哈希、会话、权限工具
│   └── api/
│       ├── auth/register|login|logout|me|change-password.js
│       ├── games.js              # 公开桌游列表
│       └── admin/users.js, admin/games.js   # 管理员接口
├── schema.sql                    # D1 表结构 + 默认桌游
├── seed-admin.sql                # 初始管理员 raycao0508
├── wrangler.toml
└── package.json
```

## 功能

- **账号系统**：用户名 + 邮箱 + 密码注册（无需邮件验证），支持用户名或邮箱登录；PBKDF2-SHA256 哈希存储，HttpOnly Cookie / Bearer Token 会话（30 天）。
- **管理员后台**（`/admin.html`）：用户列表（含邮箱）、启用/禁用、设为/取消管理员、重置密码、修改邮箱、删除用户；桌游列表管理（新增/编辑/删除/上下架）。
- **桌游列表**（首页）：由 `/api/games` 读取 D1 中已上架的桌游。
- **联机功能**：Flip 7 · 清澜版沿用原有 MQTT 房间号联机；其他桌游可后续按同样方式接入。
- **初始管理员**：用户名 `raycao0508`（密码见交付时的临时密码，登录后请立刻在“我的账号”修改）。

## 本地开发

```bash
# 安装依赖（Node 需要 18+）
pnpm install
# 创建本地 D1 数据库并初始化（本地模式）
pnpm wrangler d1 execute DB --local --file=schema.sql
pnpm wrangler d1 execute DB --local --file=seed-admin.sql
# 本地预览（http://localhost:8788）
pnpm dev
```

## 部署到 Cloudflare Pages

1. 登录 Cloudflare 账号（`pnpm wrangler login`）。
2. 创建 D1 数据库：`pnpm wrangler d1 create tabletopgamelab-db`，把返回的 `database_id` 填进 `wrangler.toml`。
3. 初始化数据库：
   ```bash
   pnpm wrangler d1 execute tabletopgamelab-db --remote --file=schema.sql
   pnpm wrangler d1 execute tabletopgamelab-db --remote --file=seed-admin.sql
   ```
4. 部署：`pnpm deploy`（首次会创建 Pages 项目 `tabletopgamelab`）。
5. 绑定自定义域名：Cloudflare Dashboard → Workers & Pages → tabletopgamelab → Custom domains → 添加 `tabletopgamelab.io`。

## 安全说明

- 密码只存 PBKDF2 哈希（120000 次迭代），不存明文。
- 管理员接口全部服务端校验管理员身份。
- 无法对已禁用账号登录；重置密码/禁用会清除其所有会话。
- 会话 Cookie 设置 `HttpOnly; SameSite=Lax; Secure`。
