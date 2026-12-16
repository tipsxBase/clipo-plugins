# Clipo 插件目录

本仓库维护 Clipo 文本插件清单、静态索引和审核脚本。插件由用户主动安装，启用后仅可处理用户选中的一条非敏感文本。新装、更新及切换版本后均需用户授权。

- [提交插件](CONTRIBUTING.md)
- [安全审核与撤回](SECURITY.md)
- [行数统计示例清单](plugins/example.line-count/manifest.json)
- [示例文件](examples/line-count.js)

## 本地验证

使用 Node.js 24，在仓库根目录执行以下命令。无需安装依赖。

```sh
node --test scripts/*.check.mjs
node scripts/generate.mjs
```

索引由每个插件的 manifest.json 生成，按 ID 排序，写入 registry/index.json。示例文件与索引位于同一输出目录。不要手工维护生成物。校验只读取清单和包字节，不会加载插件代码。

## 分发和更新

客户端和网站由用户手动[刷新官方索引](https://raw.githubusercontent.com/tipsxBase/clipo-plugins/main/registry/index.json)。只接受同目录中的单文件 JS，安装前核对 SHA-256、清单和权限。用户下载时可能短暂遇到 CDN 缓存不一致，请稍后刷新。索引和单个发行包各自限 256 KiB。绘图编辑器独立分发。

维护者在可信的 main 工作副本中仅引入已复核的投稿目录，保留原 registry 作为更新检查基线。运行上述命令，复核差异，确保清单、发行包和生成物在同一提交发布。勿运行投稿分支的脚本。发布后匿名读取索引并逐项比对实际文件。更新不能降级、复用旧文件名更换内容或在同一版本变更元数据。下架时移出对应投稿目录并重新生成索引，历史文件需单独审查处理。重新上架时还应人工比对历史版本。
