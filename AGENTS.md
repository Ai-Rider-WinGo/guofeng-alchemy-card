# 项目指令 - 国风炼金卡牌

> 本文件为项目级 ZCode 指令，会自动加载到本项目的所有 session。可覆盖全局 `~/.zcode/AGENTS.md` 的规则。

## 语言

- 与用户对话用中文，代码注释用英文。

## Git 仓库与双 Remote 配置

本项目同时托管在 GitHub 和 Gitee，已配置双 remote：

| Remote | 地址 | 协议 | 平台 |
|---|---|---|---|
| `origin` | `https://github.com/Ai-Rider-WinGo/guofeng-alchemy-card.git` | HTTPS | GitHub |
| `gitee`  | `git@gitee.com:ai-rider/guofeng-alchemy-card.git`             | SSH    | Gitee |

### 推送规则

- **默认推送命令**：需要同时推送到两个平台，按以下顺序执行：
  ```bash
  git push origin main   # GitHub（HTTPS，走代理或直连）
  git push gitee main    # Gitee（SSH，使用 ~/.ssh/id_ed25519）
  ```
- **Tag 推送**：新建 tag 后需分别推送：
  ```bash
  git push origin <tag>
  git push gitee <tag>
  ```
  或一次性推送所有 tag：`git push origin --tags && git push gitee --tags`

### Gitee 认证信息

- SSH key：`~/.ssh/id_ed25519`（ed25519）
- 公钥指纹：`SHA256:CpMUbF15ppcFTb/xP116Vapb/s+nWkERRpe9Hu5GxaM`
- Gitee 用户名：`ai-rider`（曾用名 `dragonleec`，已改名，SSH key 绑账号不绑用户名，改名不影响认证）
- 已在 `~/.ssh/known_hosts` 信任 `gitee.com` 主机指纹
- 验证连通性：`ssh -T git@gitee.com`

### Git 身份

- 用户名：`WinGo`
- 邮箱：`ai-rider@outlook.com`

## 网络代理（铁律）

所有联网操作必须走代理：
```
HTTP_PROXY=http://127.0.0.1:17891
HTTPS_PROXY=http://127.0.0.1:17891
```
注意：Gitee 的 SSH 推送不走 HTTP 代理，仅 GitHub HTTPS 推送可能需要。

## 安全约束

- 永远不要自动 push 代码，除非用户明确说"推送"或"同步"。
- 永远不要删除用户没有要求删除的文件。
- 敏感文件（.env、credentials、secrets）只读不写。
