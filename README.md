# lea-keep

个人健身饮食计算与记录。前端是 Vue，后端是 Hono + SQLite。每人一个账号，登录后只能看到自己的数据。

## 目录

```text
apps/web          页面
apps/server       后端接口和数据库
packages/shared   前后端共用的类型、校验和计算
```

以后如果要把 SQLite 换成 MySQL，主要改 `apps/server/src/storage/`。路由和页面尽量不动。

## 第一次运行

需要 Node.js 22 和 pnpm。

```bash
pnpm install
pnpm dev
```

- 页面：http://localhost:5173（如果这个端口被占用，看终端里 Vite 给出的地址）
- 接口：http://localhost:3000

开发时，页面会把 `/api` 转到后端。请两个一起开，只开页面会登录失败。改了后端代码后，重新执行一次 `pnpm dev`。

常用命令：

```bash
pnpm dev:web       只开页面
pnpm dev:server    只开后端
pnpm test          跑测试
pnpm build         打包页面
pnpm start         用后端同时提供页面和接口（需先 build）
```

## 数据放在哪

SQLite 文件：`apps/server/data/lea-keep.db`

这里用的是 Node.js 自带的 SQLite，不用另外安装 MySQL，也不用编译数据库插件。

里面有三张表：

- `users`：账号
- `sessions`：登录状态
- `snapshots`：每个用户自己的那份饮食和体重数据

备份：先停掉后端，再复制这个 `.db` 文件。

## 自己维护时看这些

- 注册 / 登录：`apps/server/src/app.ts`
- 密码和登录 Cookie：`apps/server/src/auth/`
- 读写数据库：`apps/server/src/storage/`
- 页面登录：`apps/web/src/views/AuthView.vue`
- 页面保存数据：`apps/web/src/stores/persist.ts`

用户名 2 到 32 位，可用中文、字母、数字、下划线。密码至少 6 位。密码只存哈希，不存原文。
