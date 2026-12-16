# Clipo 插件目录

本仓库维护 Clipo 文本插件与官方绘图插件的独立索引和审核脚本。以下投稿和文本权限说明仅适用于文本插件。插件由用户主动安装，启用后仅可处理用户选中的一条非敏感文本。新装、更新及切换版本后均需用户授权。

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

## 官方绘图插件

[绘图索引](https://raw.githubusercontent.com/tipsxBase/clipo-plugins/main/registry/views.json)与文本索引独立。支持的 Clipo 主程序可从插件市场手动刷新、安装或更新。已有用户须先保存并停用编辑器，切换后需重新启用。旧主程序可继续使用离线版。仅支持经宿主审核的两个固定版本，暂不接受社区绘图包。

- [Excalidraw 1.4.1](https://raw.githubusercontent.com/tipsxBase/clipo-plugins/view-packages/clipo.canvas-1.4.1.clipoview) · 24 MiB
- [Draw.io 1.1.1](https://raw.githubusercontent.com/tipsxBase/clipo-plugins/view-packages/clipo.drawio-1.1.1.clipoview) · 81 MiB
- [许可与第三方声明](https://github.com/tipsxBase/clipo-plugins/tree/view-packages)

维护者先审核版本、权限、完整 SHA-256 和配套资源，核对宿主已登记的固定摘要。先向 view-packages 发布版本化文件和许可，保留已有文件。然后在可信 main 副本用 Node.js 24 运行 `node scripts/views.mjs`，逐个匿名下载并核对大小和摘要。全部成功后才写入 registry/views.json。运行 `node --test scripts/*.check.mjs` 并复查变更后再发布 main。生成过程不执行下载包。普通克隆可能包含二进制历史，只需文本目录时可单独克隆 main 分支。
