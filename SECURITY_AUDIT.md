# 安全审计补充报告

> 审计日期：2026-07-16
> 审计范围：漏洞/密钥泄露/依赖风险/鉴权配置（补齐 `PROJECT_AUDIT.md` 未覆盖的安全维度）
> 使用的工具/技能：endor 依赖漏洞查询 + 人工代码审查

## 执行摘要

本次审计发现 **4 个 P0 级（严重）问题**，均与密钥泄露和依赖漏洞直接相关，**需要在公开仓库前立即处理**。项目已托管在 GitHub + Gitee 双平台，敏感信息均已公开可查。

| 严重度 | 数量 | 说明 |
|--------|------|------|
| 🔴 P0 严重 | 4 | 密钥泄露入仓、高危依赖漏洞 |
| 🟠 P1 高危 | 3 | CORS 全开放、无速率限制、弱密钥 |
| 🟡 P2 中危 | 2 | 依赖版本落后、DB 备份入仓 |

---

## 1. 🔴 P0 严重：敏感文件已提交到 Git（已推送至 GitHub + Gitee）

### 1.1 泄露的文件

以下 4 个文件已被 git 追踪，并随 `git push` 推送到了两个远程仓库：

| 文件 | 风险 |
|------|------|
| `server/.env` | 含 `JWT_SECRET`（开发环境，前缀 `dev-`，35 字符） |
| `server/.env.production` | 含生产 `JWT_SECRET`（25 字符）、`DATABASE_PASSWORD`（13 字符）、Redis/DB 连接信息 |
| `login.json` | 含一个**有效的 JWT token**（admin 用户，sub:1，role:super_admin） |
| `server/data2.db.bak.20260619_070128` | SQLite 数据库备份，可能含用户密码哈希 |

### 1.2 影响

- 任何人可从公开仓库克隆后，用泄露的 `JWT_SECRET` **伪造任意管理员 token**，完全接管后台
- `login.json` 里的 token 在过期前可直接使用（iat:1781789260, exp:1782394060）
- 生产数据库密码、Redis 地址已暴露

### 1.3 修复建议

```bash
# 1. 从 git 历史中彻底移除（git rm --cached 不够，历史里仍有）
# 推荐用 git-filter-repo：
pip install git-filter-repo
git filter-repo --invert-paths \
  --path server/.env \
  --path server/.env.production \
  --path login.json \
  --path server/data2.db.bak.20260619_070128

# 2. 强制推送覆盖远程历史（需协调所有协作者）
git push origin main --force
git push gitee main --force

# 3. 立即轮换所有泄露的密钥：
#    - JWT_SECRET（开发+生产）
#    - DATABASE_PASSWORD
#    - 所有已签发的 JWT token 全部失效
# 4. GitHub/Gitee 如有 branch protection，需临时关闭才能 force push
```

> ⚠️ 即使从历史移除，已克隆的人仍有副本。**密钥轮换是必须的，不能只删文件。**

---

## 2. 🔴 P0 严重：依赖漏洞（endor 查询确认）

### 2.1 漏洞依赖清单

| 包名 | 当前版本 | 最新版 | 漏洞数 | 漏洞 ID（部分） | 修复 |
|------|---------|--------|--------|-----------------|------|
| **multer** | 1.4.5-lts.1 | 2.2.0 | **8** | GHSA-xf7r-hgr6-v32p 等 8 个 | 升级到 2.2.0 |
| **next** | 16.0.0 | 16.3.0-canary | **24** | CVE-2025-66478 + 23 个 GHSA | 升级到最新稳定版 |
| **typeorm** | 0.3.0 | 0.3.31 | **2** | GHSA-q2pj-6v73-8rgj 等 | 升级到 0.3.31 |
| **sqlite3** | 5.1.0 | 6.0.1 | **1** | GHSA-jqv5-7xpx-qj74 | 升级到 6.0.1 |

**无漏洞的包**（确认安全）：`@nestjs/jwt@10`、`bcryptjs@2.4.3`、`passport-jwt@4.0.1`

### 2.2 修复建议

```bash
# server 端
cd server
npm install multer@^2.2.0 typeorm@^0.3.31 sqlite3@^6.0.1
# 验证构建
npm run build

# web 端
cd web
npm install next@latest
npm run build
```

> 注意：multer 2.x 有 breaking changes（API 变化），需检查 `server/src` 中的文件上传代码。next 16.0.0→16.3.0 应为兼容升级。

---

## 3. 🟠 P1 高危：CORS 全开放

### 3.1 现状

`server/src/main.ts:11`：
```typescript
app.enableCors();  // 无任何参数 = 允许所有来源
```

### 3.2 风险

任何网站都可向你的 API 发起跨域请求，结合已泄露的 JWT，攻击者可在第三方站点构造请求调用管理接口。

### 3.3 修复建议

```typescript
app.enableCors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001'],
  credentials: true,
});
```
在 `.env` 中配置 `CORS_ORIGIN=https://your-domain.com`。

---

## 4. 🟠 P1 高危：登录/注册接口无速率限制

### 4.1 现状

`game-auth` 控制器的 `register`、`login`、`douyin-login` 接口无任何速率限制（grep `Throttle`/`rate-limit` 无结果）。

### 4.2 风险

- 暴力破解管理员密码
- 批量注册垃圾账号
- 抽卡接口 `game/draw` 也无限制，可被刷接口消耗资源

### 4.3 修复建议

安装 `@nestjs/throttler`：
```bash
cd server && npm install @nestjs/throttler
```
```typescript
// app.module.ts
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }])],
  // ...
})
// main.ts 或 app.module 注册全局 Guard
```

---

## 5. 🟠 P1 高危：JWT 密钥强度不足

### 5.1 现状

| 环境 | JWT_SECRET 长度 | 特征 |
|------|----------------|------|
| 开发 (.env) | 35 字符 | 前缀 `dev-`，可猜测 |
| 生产 (.env.production) | 25 字符 | 过短 |

### 5.2 修复建议

生成高强度随机密钥（至少 64 字符）：
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```
替换两个 `.env` 中的 `JWT_SECRET`（注意：替换后所有已签发 token 立即失效）。

---

## 6. 🟡 P2 中危：数据库备份文件入仓

`server/data2.db.bak.20260619_070128` 被追踪。虽然 `.gitignore` 有 `*.db` 规则，但该备份文件是在规则添加前就已提交，仍被追踪。

**修复**：`git rm --cached server/data2.db.bak.20260619_070128` 并提交。

---

## 7. 鉴权配置审查（✅ 基本合理）

### 7.1 守卫使用情况

| 控制器 | 守卫 | 评价 |
|--------|------|------|
| `cards` / `pools` / `merge-rules` / `dashboard` / `audit-logs` / `users` | `JwtAuthGuard` | ✅ 管理接口已保护 |
| `game/draw` / `game/merge` / `game/daily` | `PlayerJwtAuthGuard` | ✅ 玩家接口已保护 |
| `auth/profile` / `game/auth/profile` | 局部 `@UseGuards` | ✅ |
| `public` | 无守卫 | ✅ 合理（只读 GET 接口） |
| `auth/login` / `game/auth/register` / `game/auth/login` / `game/auth/douyin-login` | 无守卫 | ⚠️ 合理但缺速率限制 |

### 7.2 SQL 注入

审查了所有 `createQueryBuilder` 调用，均使用参数化查询，**未发现原始 SQL 拼接**。✅

### 7.3 公开接口设计

`PublicController` 注释明确"只暴露 GET，严禁挂载写方法"，代码与注释一致。✅

---

## 8. 修复优先级排序

| 优先级 | 任务 | 预计工时 |
|--------|------|---------|
| **P0-1** | 从 git 历史移除 4 个敏感文件 + 强制推送 | 30 分钟 |
| **P0-2** | 轮换 JWT_SECRET、DB 密码、失效所有 token | 15 分钟 |
| **P0-3** | 升级 multer 2.x（需适配 API 变化） | 1 小时 |
| **P0-4** | 升级 next 到最新稳定版 | 30 分钟 |
| **P1-1** | 收紧 CORS 配置 | 10 分钟 |
| **P1-2** | 加速率限制（throttler） | 30 分钟 |
| **P1-3** | 生成高强度 JWT_SECRET | 5 分钟 |
| **P2-1** | 升级 typeorm / sqlite3 | 20 分钟 |
| **P2-2** | 移除 DB 备份文件追踪 | 5 分钟 |

---

## 9. 与历史审计的关系

| 维度 | `PROJECT_AUDIT.md` | 本报告 |
|------|---------------------|--------|
| 构建/类型/Lint | ✅ 已覆盖 | 不重复 |
| 数据库/Entity/Migration | ✅ 已覆盖 | 不重复 |
| API 联调 | ✅ 已覆盖 | 不重复 |
| 空指针/异常风险 | ✅ 已覆盖 | 不重复 |
| **密钥泄露** | ❌ 未覆盖 | ✅ 本次新增 |
| **依赖漏洞** | ❌ 未覆盖 | ✅ 本次新增 |
| **CORS/速率限制** | ❌ 未覆盖 | ✅ 本次新增 |
| **鉴权守卫审查** | 部分 | ✅ 本次补充 |

---

## 10. 未完成项

- endor 完整仓库扫描（vulnerabilities + secrets + dependencies + SAST + AI SAST）因 30s 超时未跑完，建议本地执行：
  ```bash
  endor scan . --scan-types vulnerabilities,secrets,dependencies,sast
  ```
- Python 脚本（`card_server.py`、`batch_generate_200.py` 等）未做深度审查，可能含硬编码 API key（ComfyUI/Doubao），建议单独审查。
