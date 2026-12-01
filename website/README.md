# 毕设选题库展示站

用React、TypeScript和Vite实现的纯前端网站，展示仓库的100个毕业设计选题。

[在线浏览](https://qingyu6688.github.io/graduation-project-proposals/) · [我的收藏](https://qingyu6688.github.io/graduation-project-proposals/?view=favorites) · [项目对比](https://qingyu6688.github.io/graduation-project-proposals/?view=compare) · [资料下载](https://qingyu6688.github.io/graduation-project-proposals/?view=downloads)

本站提供选题介绍、方案文档与展示站源码，100个业务项目仍需自行实现。无需登录；收藏、对比、功能进度和主题只保存在当前浏览器，换设备、浏览器或网址不会自动同步。功能进度可导出备份后恢复。

## 功能

- **选题目录**：按九种项目类型浏览100题，结合关键词、前后端技术和难度筛选，支持排序、分页及查询链接分享。
- **项目详情与资料**：独立展示项目介绍、100份开题报告和100份完整功能清单，支持章节定位；顶部与底部均可切换资料、前后项目及返回原列表，保留筛选和页码。
- **完整功能**：搜索模块和功能，按必做/可选、角色、业务层次及完成状态筛选，批量展开收起；100题均提供逐功能设计与待执行测试参考。
- **个人实施进度**：逐项勾选，介绍与清单同步，按题本地保存；支持备份、恢复预览、合并或替换、清空与撤销，模块和功能链接可直接定位。
- **清单导出**：原始Markdown、个人进度Markdown、当前筛选结果CSV及打印另存PDF；表格与打印可包含实施参考。
- **收藏管理**：搜索、最近收藏或难度排序、分页、单项移除、清空和撤销；支持全选本页、跨页勾选、批量取消及撤销、一键加入对比。
- **项目对比**：最多4题，比较技术栈、难度、周期、完整模块等13类字段；可只看不同项、移除、继续添加及复制链接。目录卡片、收藏和介绍页共用同一组对比选择。
- **资料下载**：单篇Markdown、完整资料ZIP，以及按收藏和资料类型打包下载，保留原目录、中文文件名与正文。
- **阅读与界面**：指南、配套资料、使用许可均在站内阅读；只有导航栏GitHub入口跳转仓库，支持亮暗主题和手机布局。

## 在线使用

1. 在目录中筛选选题，打开介绍页查看技术、难度、周期与实现范围，再阅读开题报告和完整功能清单。
2. 收藏感兴趣的项目，在“我的收藏”中搜索、排序或跨页勾选。翻页和排序保留勾选，更换搜索词会清空勾选。
3. 点击“一键加入对比”横向比较。已有项目自动去重，合计最多4题；剩余名额不足时会提示减少选择。
4. 需要离线资料时，选择下载类型后点击“批量下载资料”。下载不限4题，不改变勾选、搜索、排序和页码；失败后可沿用原选择重试。

搜索支持TS／TypeScript、Py／Python、Node／NodeJS／Node.js、Go／Golang、ReactJS／React、VueJS／Vue、若依／RuoYi等别名，不区分大小写。多个关键词用空格分隔，表示同时满足，例如“TS 校园”或“Py React”。技术词按当前推荐方案匹配，其他关键词继续搜索名称、编号和功能模块。

| 下载类型 | 每个项目包含的文档 |
| --- | --- |
| 只下载开题报告 | 1份开题报告 |
| 只下载完整功能清单 | 1份完整功能清单 |
| 两者一起下载（默认） | 1份开题报告和1份完整功能清单 |

资料在浏览器中打包为ZIP，文件名标明类型、题数和资料版本。打包期间锁定下载类型；完成后在浏览器下载列表中查看文件。

## 运行

需要Node.js 22.12及以上，推荐使用当前部署环境的Node.js 24。在仓库的`website`目录执行：

```powershell
npm ci
npm run dev
```

开发地址为`http://127.0.0.1:5173/`。生产构建使用`npm run build`，本地预览使用`npm run preview`，地址为`http://127.0.0.1:4173/`。产物在本目录的`dist/`，可由静态HTTP服务器托管。

## GitHub Pages部署

仓库已使用GitHub Actions作为Pages发布来源。推送到`main`后，现有`.github/workflows/check.yml`先运行资料与前端检查，再将`website/dist/`部署到GitHub Pages；也可在Actions页面选择“选题与报告检查”，使用`main`分支手动运行。标签和PR只检查，不发布网站。配置与排错见[环境与部署说明](docs/环境与部署说明.md)。

## 维护

原始资料在仓库`.github/maintenance/catalog/`。在本目录运行`npm run sync-data`重新导出，`npm run check-data`检查是否同步。`src/data/`由脚本生成，请修改原始素材后导出。

仓库首页`README.md`由`.github/maintenance/scripts/build_catalog.py`生成。更新首页说明应修改生成模板；网站地址统一维护在`.github/maintenance/catalog/config.json`的`website_url`中，生成目录后再同步前端资料。

项目介绍使用`?project=1`，开题报告与完整清单使用`?document=report-001`和`?document=functions-001`，下载页使用`?view=downloads`，收藏页使用`?view=favorites`，对比页使用`?view=compare&compare=1,37,41`。刷新和直接访问无需服务器配置路由回退，原项目链接直接打开独立详情页。筛选、排序、收藏筛选与页码可以随阅读链接保留。

检查命令：`npm test`、`npm run lint`、`npm run build`。

- [开发设计说明](docs/开发设计说明.md)
- [功能清单使用指南](docs/功能清单使用指南.md)
- [功能模块增强设计](docs/功能模块增强设计.md)
- [环境与部署说明](docs/环境与部署说明.md)
- [测试报告](docs/测试报告.md)
- [更新日志](docs/更新日志.md)
- [返回选题资料首页](../README.md)

文档维护备注：maorongkang@gmail.com。
