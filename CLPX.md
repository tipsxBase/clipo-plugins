# CLPX 签名索引

[签名索引](registry/packages.json)由维护者在审核后签署。现有 index.json、views.json 和已发布的旧文件仅用于兼容。view-packages 分支按插件 ID 和版本保存不可变的压缩包及许可。

## 匿名复核

使用 Node.js 24。运行 `node --test scripts/*.check.mjs` 离线验签，再运行 `node scripts/packages.mjs` 逐个匿名下载并复核长度与 SHA-256。应通过另外信任的宿主发行版核对 [公钥](scripts/signed.ts)。当前 Ed25519 原始公钥的 Base64 为 `VBbHlzNmsQSrhAU3AeECNICDcDE/qpDwDmWDFieLlYc=`。

## 契约

- sequence 为正安全整数。payload 为条目数组的紧凑 JSON 字符串。Ed25519 签名覆盖 UTF-8 编码的 `clipo-packages-v1\n<十进制序号>\n<payload 原文>`，两个分隔符都是 LF，无末尾换行。signature 使用标准 Base64。
- 仅允许同仓库 view-packages 分支下的 `<id>-<version>.clpx`。size 和 sha256 绑定压缩包，contentSha256 绑定还原后的安装内容。官方绘图额外绑定 recordHash 和 scriptHash，分别核对授权记录和 CSP 脚本。签名代表市场审核结果，不代替用户授权。
- 文本仅允许 selectedText。绘图限两种受信身份和既有权限。调整身份、接口、权限、资源结构或公钥时需重新审定宿主兼容性。

## 更新与撤回

1. 按 SECURITY.md 独立核对提交者、源码、依赖、重建结果和许可证。以受信 SDK 构建，用宿主隔离测试验证场景读写、存储和降级兼容性。索引中同一 ID 只出现一次，版本递增，同版本任何字段不得替换。
2. 先发布版本化包和许可，匿名核对字节。独立复核安装内容、记录、脚本、权限和传输摘要。只在获授权的签名环境使用专用密钥签署最终清单。禁止向项目、日志和 CI 提交私钥。签名后运行上述两项检查，再发布索引。
3. 撤回时提高序号并从新索引移除对应条目。不能用旧索引回滚。已安装副本保持可离线使用，必要时另行通知用户停用。密钥失效时暂停发布并通过受信任的客户端和网站更新更换公钥。
