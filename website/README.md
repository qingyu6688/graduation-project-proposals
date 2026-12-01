# 毕设选题库展示站

用React、TypeScript和Vite实现的纯前端网站，展示仓库的100个毕业设计选题。

## 功能

- 按九种项目类型浏览，组合筛选推荐后端、前端和难度。
- 按题名、编号、技术或功能模块搜索，支持难度排序与分页。
- 查看项目问题、使用角色、技术路线、验证方式和范围边界。
- 按需展开每题全部功能模块、页面、功能点、输入输出和验收条件。
- 开题报告与完整功能清单使用原GitHub地址。
- 本地收藏、分享查询链接、亮暗主题和手机适配。

## 运行

在本目录执行：

```powershell
npm ci
npm run dev
```

生产构建：`npm run build`。产物在本目录的`dist/`，可由静态HTTP服务器托管。

## 维护

原始资料在仓库`.github/maintenance/catalog/`。在本目录运行`npm run sync-data`重新导出，`npm run check-data`检查是否同步。`src/data/`由脚本生成，请修改原始素材后导出。

检查命令：`npm test`、`npm run lint`、`npm run build`。

- [开发设计说明](docs/开发设计说明.md)
- [环境与部署说明](docs/环境与部署说明.md)
- [测试报告](docs/测试报告.md)
- [更新日志](docs/更新日志.md)
- [返回选题资料首页](../README.md)

文档维护备注：maorongkang@gmail.com。
