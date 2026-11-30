# 软件工程毕设：100个选题与开题报告

100个软件工程本科毕设选题，配套 **100份开题报告、100份完整功能清单**。按管理系统、分析系统、平台、工具、助手等类型浏览，每题提供两份资料的直达链接。

版本 **1.3.8** · 更新 **2026-12-01** · [使用许可](LICENSE.md) · [最新版下载](https://github.com/qingyu6688/graduation-project-proposals/releases/latest)

[选题目录](#按类型浏览) · [开题报告](开题报告/) · [完整功能清单](功能清单/)

每题包含10—12个模块、46—58个功能点，列明角色、页面、输入输出、验收条件及必做或扩展范围。

表格列出推荐的前端、后端、难度与预计开发周期，候选组合见对应报告。周期为单人完成核心功能的估算，另留测试、论文和答辩时间，完整14周计划见报告。桌面选题按界面与本地核心技术展示。

> 资料是选题方案与开题报告草案。系统实现、用户调研与实验需本人完成，学校提交版按本校要求及实际研究修改。

## 按技术栈和难度快速查找

按每题当前推荐方案统计；同一选题可出现在后端、前端和难度索引中。点击入口直接查看匹配选题及两份资料链接，候选和辅助技术见报告。

| 查找方式 | 快速入口（题数） |
| --- | --- |
| 后端 / 核心技术 | [Java（40）](.github/resources/docs/技术栈与难度索引.md#java) · [Python（39）](.github/resources/docs/技术栈与难度索引.md#python) · [Node.js（4）](.github/resources/docs/技术栈与难度索引.md#nodejs) · [Go（8）](.github/resources/docs/技术栈与难度索引.md#go) · [Rust（9）](.github/resources/docs/技术栈与难度索引.md#rust) |
| 前端 / 界面 | [Vue（61）](.github/resources/docs/技术栈与难度索引.md#vue) · [React（35）](.github/resources/docs/技术栈与难度索引.md#react) · [PySide6（4）](.github/resources/docs/技术栈与难度索引.md#pyside6) |
| 难度 | [基础（18）](.github/resources/docs/技术栈与难度索引.md#基础) · [进阶（68）](.github/resources/docs/技术栈与难度索引.md#进阶) · [挑战（14）](.github/resources/docs/技术栈与难度索引.md#挑战) |

## 按选题类型、技术栈和难度组合查找

同时匹配选题类型、推荐后端、前端与难度，点击题数直接查看对应选题。0题表示当前推荐方案暂无匹配项，其他候选方案见报告。

| 选题类型 | 后端 / 核心 | 前端 / 界面 | 基础 | 进阶 | 挑战 |
| --- | --- | --- | --- | --- | --- |
| 管理系统 | Java | Vue | [13题](.github/resources/docs/技术栈与难度组合索引.md#管理系统javavue基础) | [23题](.github/resources/docs/技术栈与难度组合索引.md#管理系统javavue进阶) | 0题 |
| 分析系统 | Python | Vue | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#分析系统pythonvue进阶) | 0题 |
| 分析系统 | Python | React | 0题 | [5题](.github/resources/docs/技术栈与难度组合索引.md#分析系统pythonreact进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#分析系统pythonreact挑战) |
| 平台 | Java | Vue | 0题 | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#平台javavue挑战) |
| 平台 | Java | React | 0题 | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#平台javareact挑战) |
| 平台 | Python | Vue | 0题 | [2题](.github/resources/docs/技术栈与难度组合索引.md#平台pythonvue进阶) | 0题 |
| 平台 | Python | React | 0题 | [3题](.github/resources/docs/技术栈与难度组合索引.md#平台pythonreact进阶) | [4题](.github/resources/docs/技术栈与难度组合索引.md#平台pythonreact挑战) |
| 平台 | Node.js | React | 0题 | [2题](.github/resources/docs/技术栈与难度组合索引.md#平台nodejsreact进阶) | 0题 |
| 平台 | Go | Vue | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#平台govue进阶) | 0题 |
| 平台 | Go | React | 0题 | [3题](.github/resources/docs/技术栈与难度组合索引.md#平台goreact进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#平台goreact挑战) |
| 工具 | Python | Vue | 0题 | [2题](.github/resources/docs/技术栈与难度组合索引.md#工具pythonvue进阶) | 0题 |
| 工具 | Python | React | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#工具pythonreact进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#工具pythonreact挑战) |
| 工具 | Python | PySide6 | [2题](.github/resources/docs/技术栈与难度组合索引.md#工具pythonpyside6基础) | [2题](.github/resources/docs/技术栈与难度组合索引.md#工具pythonpyside6进阶) | 0题 |
| 工具 | Node.js | React | 0题 | [2题](.github/resources/docs/技术栈与难度组合索引.md#工具nodejsreact进阶) | 0题 |
| 工具 | Rust | Vue | [2题](.github/resources/docs/技术栈与难度组合索引.md#工具rustvue基础) | [6题](.github/resources/docs/技术栈与难度组合索引.md#工具rustvue进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#工具rustvue挑战) |
| 助手 | Python | React | 0题 | [2题](.github/resources/docs/技术栈与难度组合索引.md#助手pythonreact进阶) | 0题 |
| 应用系统 | Java | Vue | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#应用系统javavue进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#应用系统javavue挑战) |
| 应用系统 | Python | Vue | 0题 | [3题](.github/resources/docs/技术栈与难度组合索引.md#应用系统pythonvue进阶) | 0题 |
| 应用系统 | Python | React | [1题](.github/resources/docs/技术栈与难度组合索引.md#应用系统pythonreact基础) | [6题](.github/resources/docs/技术栈与难度组合索引.md#应用系统pythonreact进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#应用系统pythonreact挑战) |
| 仿真系统 | Python | Vue | 0题 | [2题](.github/resources/docs/技术栈与难度组合索引.md#仿真系统pythonvue进阶) | 0题 |
| 仿真系统 | Go | Vue | 0题 | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#仿真系统govue挑战) |
| 网关 | Go | Vue | 0题 | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#网关govue挑战) |
| 服务 | Go | React | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#服务goreact进阶) | 0题 |

<details>
<summary>不限选题类型，按技术栈和难度查找</summary>

## 按技术栈和难度组合查找

同时匹配推荐后端、前端与难度，点击题数直接查看对应选题。0题表示当前推荐方案暂无匹配项，其他候选方案见报告。

| 后端 / 核心 | 前端 / 界面 | 基础 | 进阶 | 挑战 |
| --- | --- | --- | --- | --- |
| Java | Vue | [13题](.github/resources/docs/技术栈与难度组合索引.md#javavue基础) | [24题](.github/resources/docs/技术栈与难度组合索引.md#javavue进阶) | [2题](.github/resources/docs/技术栈与难度组合索引.md#javavue挑战) |
| Java | React | 0题 | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#javareact挑战) |
| Python | Vue | 0题 | [10题](.github/resources/docs/技术栈与难度组合索引.md#pythonvue进阶) | 0题 |
| Python | React | [1题](.github/resources/docs/技术栈与难度组合索引.md#pythonreact基础) | [17题](.github/resources/docs/技术栈与难度组合索引.md#pythonreact进阶) | [7题](.github/resources/docs/技术栈与难度组合索引.md#pythonreact挑战) |
| Python | PySide6 | [2题](.github/resources/docs/技术栈与难度组合索引.md#pythonpyside6基础) | [2题](.github/resources/docs/技术栈与难度组合索引.md#pythonpyside6进阶) | 0题 |
| Node.js | React | 0题 | [4题](.github/resources/docs/技术栈与难度组合索引.md#nodejsreact进阶) | 0题 |
| Go | Vue | 0题 | [1题](.github/resources/docs/技术栈与难度组合索引.md#govue进阶) | [2题](.github/resources/docs/技术栈与难度组合索引.md#govue挑战) |
| Go | React | 0题 | [4题](.github/resources/docs/技术栈与难度组合索引.md#goreact进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#goreact挑战) |
| Rust | Vue | [2题](.github/resources/docs/技术栈与难度组合索引.md#rustvue基础) | [6题](.github/resources/docs/技术栈与难度组合索引.md#rustvue进阶) | [1题](.github/resources/docs/技术栈与难度组合索引.md#rustvue挑战) |

</details>

## 按类型浏览

点击类型跳转到对应目录；每个选题右侧均可直接打开开题报告和完整功能清单。

| 类型 | 选题数 | 主要内容 |
| --- | ---: | --- |
| [管理系统](#管理系统) | 36 | 校园服务、企业协作、交易履约等业务管理，统一采用若依Plus。 |
| [分析系统](#分析系统) | 7 | 数据统计、趋势分析、预测与指标评估。 |
| [平台](#平台) | 18 | 任务编排、测试执行、运行监测与协作处理。 |
| [工具](#工具) | 19 | 文件处理、开发诊断、内容校验与本地效率工具。 |
| [助手](#助手) | 2 | 论文阅读、引用定位与新闻出处核对。 |
| [应用系统](#应用系统) | 13 | 问答、检索、识别、推荐、监测与路径规划等专项应用。 |
| [仿真系统](#仿真系统) | 3 | 在可重复场景中完成调拨推演、路线仿真和设备状态回放。 |
| [网关](#网关) | 1 | 接口配额、身份计量与限流策略。 |
| [服务](#服务) | 1 | 分片上传、断点续传与文件完整性校验。 |

## 管理系统

共36题。校园服务、企业协作、交易履约等业务管理，统一采用若依Plus。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | 校园报修管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/001-校园报修管理系统.md) | [完整功能清单](功能清单/01-校园服务/001-校园报修管理系统.md) |
| 002 | 实验设备管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/002-实验设备管理系统.md) | [完整功能清单](功能清单/01-校园服务/002-实验设备管理系统.md) |
| 003 | 毕业设计管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/003-毕业设计管理系统.md) | [完整功能清单](功能清单/01-校园服务/003-毕业设计管理系统.md) |
| 004 | 社团活动管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/004-社团活动管理系统.md) | [完整功能清单](功能清单/01-校园服务/004-社团活动管理系统.md) |
| 005 | 宿舍床位管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/01-校园服务/005-宿舍床位管理系统.md) | [完整功能清单](功能清单/01-校园服务/005-宿舍床位管理系统.md) |
| 006 | 失物招领管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/006-失物招领管理系统.md) | [完整功能清单](功能清单/01-校园服务/006-失物招领管理系统.md) |
| 007 | 校园场地管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/01-校园服务/007-校园场地管理系统.md) | [完整功能清单](功能清单/01-校园服务/007-校园场地管理系统.md) |
| 008 | 学业预警管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/01-校园服务/008-学业预警管理系统.md) | [完整功能清单](功能清单/01-校园服务/008-学业预警管理系统.md) |
| 009 | 学生实习管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/009-学生实习管理系统.md) | [完整功能清单](功能清单/01-校园服务/009-学生实习管理系统.md) |
| 010 | 二手教材管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/010-二手教材管理系统.md) | [完整功能清单](功能清单/01-校园服务/010-二手教材管理系统.md) |
| 011 | 售后工单管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/011-售后工单管理系统.md) | [完整功能清单](功能清单/02-企业协作/011-售后工单管理系统.md) |
| 012 | 审批流程管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/012-审批流程管理系统.md) | [完整功能清单](功能清单/02-企业协作/012-审批流程管理系统.md) |
| 013 | 项目工时管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/02-企业协作/013-项目工时管理系统.md) | [完整功能清单](功能清单/02-企业协作/013-项目工时管理系统.md) |
| 014 | 采购入库管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/014-采购入库管理系统.md) | [完整功能清单](功能清单/02-企业协作/014-采购入库管理系统.md) |
| 015 | 仓储库存管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/015-仓储库存管理系统.md) | [完整功能清单](功能清单/02-企业协作/015-仓储库存管理系统.md) |
| 016 | 合同履约管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/02-企业协作/016-合同履约管理系统.md) | [完整功能清单](功能清单/02-企业协作/016-合同履约管理系统.md) |
| 017 | 设备巡检管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/02-企业协作/017-设备巡检管理系统.md) | [完整功能清单](功能清单/02-企业协作/017-设备巡检管理系统.md) |
| 018 | 会议任务管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/02-企业协作/018-会议任务管理系统.md) | [完整功能清单](功能清单/02-企业协作/018-会议任务管理系统.md) |
| 019 | 企业培训管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/02-企业协作/019-企业培训管理系统.md) | [完整功能清单](功能清单/02-企业协作/019-企业培训管理系统.md) |
| 020 | 志愿服务管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/020-志愿服务管理系统.md) | [完整功能清单](功能清单/02-企业协作/020-志愿服务管理系统.md) |
| 021 | 门店预约管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/021-门店预约管理系统.md) | [完整功能清单](功能清单/03-交易与履约/021-门店预约管理系统.md) |
| 022 | 食堂订餐管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/022-食堂订餐管理系统.md) | [完整功能清单](功能清单/03-交易与履约/022-食堂订餐管理系统.md) |
| 023 | 自提柜管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/023-自提柜管理系统.md) | [完整功能清单](功能清单/03-交易与履约/023-自提柜管理系统.md) |
| 024 | 停车预约管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/024-停车预约管理系统.md) | [完整功能清单](功能清单/03-交易与履约/024-停车预约管理系统.md) |
| 025 | 物品租赁管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/025-物品租赁管理系统.md) | [完整功能清单](功能清单/03-交易与履约/025-物品租赁管理系统.md) |
| 026 | 活动票务管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/026-活动票务管理系统.md) | [完整功能清单](功能清单/03-交易与履约/026-活动票务管理系统.md) |
| 027 | 团购核销管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/027-团购核销管理系统.md) | [完整功能清单](功能清单/03-交易与履约/027-团购核销管理系统.md) |
| 028 | 积分兑换管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/028-积分兑换管理系统.md) | [完整功能清单](功能清单/03-交易与履约/028-积分兑换管理系统.md) |
| 029 | 订阅权益管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/029-订阅权益管理系统.md) | [完整功能清单](功能清单/03-交易与履约/029-订阅权益管理系统.md) |
| 030 | 团餐配送管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/03-交易与履约/030-团餐配送管理系统.md) | [完整功能清单](功能清单/03-交易与履约/030-团餐配送管理系统.md) |
| 033 | 软件缺陷管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/033-软件缺陷管理系统.md) | [完整功能清单](功能清单/04-数据分析/033-软件缺陷管理系统.md) |
| 036 | 开放数据管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/04-数据分析/036-开放数据管理系统.md) | [完整功能清单](功能清单/04-数据分析/036-开放数据管理系统.md) |
| 039 | 课程评价管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/039-课程评价管理系统.md) | [完整功能清单](功能清单/04-数据分析/039-课程评价管理系统.md) |
| 048 | 产品反馈管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/048-产品反馈管理系统.md) | [完整功能清单](功能清单/05-人工智能与检索/048-产品反馈管理系统.md) |
| 063 | 数据授权管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/063-数据授权管理系统.md) | [完整功能清单](功能清单/07-安全与隐私/063-数据授权管理系统.md) |
| 068 | 数据导出管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/068-数据导出管理系统.md) | [完整功能清单](功能清单/07-安全与隐私/068-数据导出管理系统.md) |

## 分析系统

共7题。数据统计、趋势分析、预测与指标评估。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 034 | 校园能耗分析系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/034-校园能耗分析系统.md) | [完整功能清单](功能清单/04-数据分析/034-校园能耗分析系统.md) |
| 035 | 招聘技能需求分析系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/035-招聘技能需求分析系统.md) | [完整功能清单](功能清单/04-数据分析/035-招聘技能需求分析系统.md) |
| 037 | 食堂销量预测系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/037-食堂销量预测系统.md) | [完整功能清单](功能清单/04-数据分析/037-食堂销量预测系统.md) |
| 038 | 公交到站与换乘分析系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/038-公交到站与换乘分析系统.md) | [完整功能清单](功能清单/04-数据分析/038-公交到站与换乘分析系统.md) |
| 054 | 测试用例优先级分析系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/054-测试用例优先级分析系统.md) | [完整功能清单](功能清单/06-测试与质量/054-测试用例优先级分析系统.md) |
| 073 | 接口链路分析系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/08-部署与运维/073-接口链路分析系统.md) | [完整功能清单](功能清单/08-部署与运维/073-接口链路分析系统.md) |
| 092 | 单车停放分析系统 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI / 模拟器 | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/092-单车停放分析系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/092-单车停放分析系统.md) |

## 平台

共18题。任务编排、测试执行、运行监测与协作处理。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 032 | 数据清洗与任务编排平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/04-数据分析/032-数据清洗与任务编排平台.md) | [完整功能清单](功能清单/04-数据分析/032-数据清洗与任务编排平台.md) |
| 040 | 数据血缘分析平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/04-数据分析/040-数据血缘分析平台.md) | [完整功能清单](功能清单/04-数据分析/040-数据血缘分析平台.md) |
| 051 | OpenAPI契约测试平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/051-OpenAPI契约测试平台.md) | [完整功能清单](功能清单/06-测试与质量/051-OpenAPI契约测试平台.md) |
| 052 | 浏览器回归测试平台 | React + TypeScript + Vite + Ant Design | Node.js / NestJS / TypeScript | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/052-浏览器回归测试平台.md) | [完整功能清单](功能清单/06-测试与质量/052-浏览器回归测试平台.md) |
| 056 | 测试覆盖率门禁平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/056-测试覆盖率门禁平台.md) | [完整功能清单](功能清单/06-测试与质量/056-测试覆盖率门禁平台.md) |
| 058 | 数据库迁移验证平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/06-测试与质量/058-数据库迁移验证平台.md) | [完整功能清单](功能清单/06-测试与质量/058-数据库迁移验证平台.md) |
| 060 | 并发故障验证平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/06-测试与质量/060-并发故障验证平台.md) | [完整功能清单](功能清单/06-测试与质量/060-并发故障验证平台.md) |
| 061 | 多租户权限验证平台 | Vue 3 + TypeScript + Vite + Element Plus | Java / Spring Boot | 挑战 | 10—12周 | [开题报告](开题报告/07-安全与隐私/061-多租户权限验证平台.md) | [完整功能清单](功能清单/07-安全与隐私/061-多租户权限验证平台.md) |
| 071 | 容器应用发布与回滚平台 | React + TypeScript + Vite + Ant Design | Go / Gin | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/071-容器应用发布与回滚平台.md) | [完整功能清单](功能清单/08-部署与运维/071-容器应用发布与回滚平台.md) |
| 072 | 应用日志检索平台 | React + TypeScript + Vite + Ant Design | Go / Gin | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/072-应用日志检索平台.md) | [完整功能清单](功能清单/08-部署与运维/072-应用日志检索平台.md) |
| 074 | 服务探测与告警平台 | React + TypeScript + Vite + Ant Design | Go / Gin | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/074-服务探测与告警平台.md) | [完整功能清单](功能清单/08-部署与运维/074-服务探测与告警平台.md) |
| 075 | 定时任务调度平台 | React + TypeScript + Vite + Ant Design | Go / Gin | 挑战 | 10—12周 | [开题报告](开题报告/08-部署与运维/075-定时任务调度平台.md) | [完整功能清单](功能清单/08-部署与运维/075-定时任务调度平台.md) |
| 077 | 配置灰度验证平台 | React + TypeScript + Vite + Ant Design | Node.js / NestJS / TypeScript | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/077-配置灰度验证平台.md) | [完整功能清单](功能清单/08-部署与运维/077-配置灰度验证平台.md) |
| 078 | 缓存一致性实验平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/08-部署与运维/078-缓存一致性实验平台.md) | [完整功能清单](功能清单/08-部署与运维/078-缓存一致性实验平台.md) |
| 080 | 异步任务处理平台 | React + TypeScript + Vite + Ant Design | Java / Spring Boot | 挑战 | 10—12周 | [开题报告](开题报告/08-部署与运维/080-异步任务处理平台.md) | [完整功能清单](功能清单/08-部署与运维/080-异步任务处理平台.md) |
| 091 | 设备接入与离线告警平台 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI / 模拟器 | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/091-设备接入与离线告警平台.md) | [完整功能清单](功能清单/10-物联网与时空应用/091-设备接入与离线告警平台.md) |
| 093 | 冷链温度监测平台 | Vue 3 + TypeScript + Vite + Element Plus | Go / Gin | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/093-冷链温度监测平台.md) | [完整功能清单](功能清单/10-物联网与时空应用/093-冷链温度监测平台.md) |
| 094 | 灌溉用水仿真平台 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI / 模拟器 | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/094-灌溉用水仿真平台.md) | [完整功能清单](功能清单/10-物联网与时空应用/094-灌溉用水仿真平台.md) |

## 工具

共19题。文件处理、开发诊断、内容校验与本地效率工具。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 053 | 接口录制与回放工具 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/06-测试与质量/053-接口录制与回放工具.md) | [完整功能清单](功能清单/06-测试与质量/053-接口录制与回放工具.md) |
| 055 | 环境诊断工具 | PySide6 + Qt Widgets（Python原生桌面） | Python / PySide6 | 基础 | 6—8周 | [开题报告](开题报告/06-测试与质量/055-环境诊断工具.md) | [完整功能清单](功能清单/06-测试与质量/055-环境诊断工具.md) |
| 057 | 前端性能回归工具 | React + TypeScript + Vite + Ant Design | Node.js / NestJS / TypeScript | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/057-前端性能回归工具.md) | [完整功能清单](功能清单/06-测试与质量/057-前端性能回归工具.md) |
| 059 | 无障碍检查工具 | React + TypeScript + Vite + Ant Design | Node.js / NestJS / TypeScript | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/059-无障碍检查工具.md) | [完整功能清单](功能清单/06-测试与质量/059-无障碍检查工具.md) |
| 062 | 文档脱敏工具 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/062-文档脱敏工具.md) | [完整功能清单](功能清单/07-安全与隐私/062-文档脱敏工具.md) |
| 064 | 软件依赖与许可证检查工具 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/064-软件依赖与许可证检查工具.md) | [完整功能清单](功能清单/07-安全与隐私/064-软件依赖与许可证检查工具.md) |
| 065 | 提交密钥检测工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/065-提交密钥检测工具.md) | [完整功能清单](功能清单/07-安全与隐私/065-提交密钥检测工具.md) |
| 069 | 审计摘要与篡改验证工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/069-审计摘要与篡改验证工具.md) | [完整功能清单](功能清单/07-安全与隐私/069-审计摘要与篡改验证工具.md) |
| 076 | 数据库备份恢复工具 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/076-数据库备份恢复工具.md) | [完整功能清单](功能清单/08-部署与运维/076-数据库备份恢复工具.md) |
| 081 | 本地文件搜索工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/081-本地文件搜索工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/081-本地文件搜索工具.md) |
| 082 | 重复文件整理工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/082-重复文件整理工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/082-重复文件整理工具.md) |
| 083 | 项目环境检查工具 | PySide6 + Qt Widgets（Python原生桌面） | Python / PySide6 | 基础 | 6—8周 | [开题报告](开题报告/09-桌面与开发工具/083-项目环境检查工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/083-项目环境检查工具.md) |
| 084 | 数据库结构比较工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/084-数据库结构比较工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/084-数据库结构比较工具.md) |
| 085 | API调试桌面工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/085-API调试桌面工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/085-API调试桌面工具.md) |
| 086 | Markdown链接检查工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 基础 | 6—8周 | [开题报告](开题报告/09-桌面与开发工具/086-Markdown链接检查工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/086-Markdown链接检查工具.md) |
| 087 | 离线图片批处理工具 | PySide6 + Qt Widgets（Python原生桌面） | Python / PySide6 | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/087-离线图片批处理工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/087-离线图片批处理工具.md) |
| 088 | 本地加密备份工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 挑战 | 10—12周 | [开题报告](开题报告/09-桌面与开发工具/088-本地加密备份工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/088-本地加密备份工具.md) |
| 089 | Git提交辅助工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 基础 | 6—8周 | [开题报告](开题报告/09-桌面与开发工具/089-Git提交辅助工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/089-Git提交辅助工具.md) |
| 090 | 日志脱敏打包工具 | PySide6 + Qt Widgets（Python原生桌面） | Python / PySide6 | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/090-日志脱敏打包工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/090-日志脱敏打包工具.md) |

## 助手

共2题。论文阅读、引用定位与新闻出处核对。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 044 | 论文阅读与引用定位助手 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/044-论文阅读与引用定位助手.md) | [完整功能清单](功能清单/05-人工智能与检索/044-论文阅读与引用定位助手.md) |
| 049 | 新闻出处核对助手 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/049-新闻出处核对助手.md) | [完整功能清单](功能清单/05-人工智能与检索/049-新闻出处核对助手.md) |

## 应用系统

共13题。问答、检索、识别、推荐、监测与路径规划等专项应用。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 031 | 表格数据质量校验系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 基础 | 6—8周 | [开题报告](开题报告/04-数据分析/031-表格数据质量校验系统.md) | [完整功能清单](功能清单/04-数据分析/031-表格数据质量校验系统.md) |
| 041 | 校园知识库问答系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/05-人工智能与检索/041-校园知识库问答系统.md) | [完整功能清单](功能清单/05-人工智能与检索/041-校园知识库问答系统.md) |
| 042 | 课程资源检索系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/042-课程资源检索系统.md) | [完整功能清单](功能清单/05-人工智能与检索/042-课程资源检索系统.md) |
| 043 | 相似问题归并系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/043-相似问题归并系统.md) | [完整功能清单](功能清单/05-人工智能与检索/043-相似问题归并系统.md) |
| 045 | 合同条款差异复核系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/045-合同条款差异复核系统.md) | [完整功能清单](功能清单/05-人工智能与检索/045-合同条款差异复核系统.md) |
| 046 | 扫描表单识别与校验系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/046-扫描表单识别与校验系统.md) | [完整功能清单](功能清单/05-人工智能与检索/046-扫描表单识别与校验系统.md) |
| 047 | 学习资源推荐系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/047-学习资源推荐系统.md) | [完整功能清单](功能清单/05-人工智能与检索/047-学习资源推荐系统.md) |
| 050 | 图片近重复检索系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/05-人工智能与检索/050-图片近重复检索系统.md) | [完整功能清单](功能清单/05-人工智能与检索/050-图片近重复检索系统.md) |
| 066 | 文件上传与安全预览系统 | Vue 3 + TypeScript + Vite + Element Plus | Java / Spring Boot | 挑战 | 10—12周 | [开题报告](开题报告/07-安全与隐私/066-文件上传与安全预览系统.md) | [完整功能清单](功能清单/07-安全与隐私/066-文件上传与安全预览系统.md) |
| 067 | 账号会话安全系统 | Vue 3 + TypeScript + Vite + Element Plus | Java / Spring Boot | 进阶 | 8—10周 | [开题报告](开题报告/07-安全与隐私/067-账号会话安全系统.md) | [完整功能清单](功能清单/07-安全与隐私/067-账号会话安全系统.md) |
| 095 | 教室环境监测系统 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI / 模拟器 | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/095-教室环境监测系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/095-教室环境监测系统.md) |
| 096 | 校园无障碍路径规划系统 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/096-校园无障碍路径规划系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/096-校园无障碍路径规划系统.md) |
| 099 | 展馆导览与路线规划系统 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI / 模拟器 | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/099-展馆导览与路线规划系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/099-展馆导览与路线规划系统.md) |

## 仿真系统

共3题。在可重复场景中完成调拨推演、路线仿真和设备状态回放。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 097 | 应急物资调拨仿真系统 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/097-应急物资调拨仿真系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/097-应急物资调拨仿真系统.md) |
| 098 | 垃圾收运路线仿真系统 | Vue 3 + TypeScript + Vite + Element Plus | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/10-物联网与时空应用/098-垃圾收运路线仿真系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/098-垃圾收运路线仿真系统.md) |
| 100 | 设备状态回放与仿真系统 | Vue 3 + TypeScript + Vite + Element Plus | Go / Gin | 挑战 | 10—12周 | [开题报告](开题报告/10-物联网与时空应用/100-设备状态回放与仿真系统.md) | [完整功能清单](功能清单/10-物联网与时空应用/100-设备状态回放与仿真系统.md) |

## 网关

共1题。接口配额、身份计量与限流策略。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 070 | 接口配额与限流网关 | Vue 3 + TypeScript + Vite + Element Plus | Go / Gin | 挑战 | 10—12周 | [开题报告](开题报告/07-安全与隐私/070-接口配额与限流网关.md) | [完整功能清单](功能清单/07-安全与隐私/070-接口配额与限流网关.md) |

## 服务

共1题。分片上传、断点续传与文件完整性校验。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 079 | 文件断点续传服务 | React + TypeScript + Vite + Ant Design | Go / Gin | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/079-文件断点续传服务.md) | [完整功能清单](功能清单/08-部署与运维/079-文件断点续传服务.md) |

## 更多浏览方式

<details>
<summary>优先考虑的10题</summary>

结合单人可完成性、可复现性和答辩展示空间选择，具体范围仍需导师确认。

| 编号 | 选题 | 前端 / 界面 | 后端 / 核心实现 | 难度 | 预计开发周期 | 开题报告 | 完整功能清单 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 001 | 校园报修管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/001-校园报修管理系统.md) | [完整功能清单](功能清单/01-校园服务/001-校园报修管理系统.md) |
| 002 | 实验设备管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 基础 | 6—8周 | [开题报告](开题报告/01-校园服务/002-实验设备管理系统.md) | [完整功能清单](功能清单/01-校园服务/002-实验设备管理系统.md) |
| 011 | 售后工单管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/011-售后工单管理系统.md) | [完整功能清单](功能清单/02-企业协作/011-售后工单管理系统.md) |
| 014 | 采购入库管理系统 | 若依 Plus Vue前端 / Vue 3 + TypeScript + Element Plus + Vite | 若依 Plus / RuoYi-Vue-Plus | 进阶 | 8—10周 | [开题报告](开题报告/02-企业协作/014-采购入库管理系统.md) | [完整功能清单](功能清单/02-企业协作/014-采购入库管理系统.md) |
| 031 | 表格数据质量校验系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 基础 | 6—8周 | [开题报告](开题报告/04-数据分析/031-表格数据质量校验系统.md) | [完整功能清单](功能清单/04-数据分析/031-表格数据质量校验系统.md) |
| 041 | 校园知识库问答系统 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 挑战 | 10—12周 | [开题报告](开题报告/05-人工智能与检索/041-校园知识库问答系统.md) | [完整功能清单](功能清单/05-人工智能与检索/041-校园知识库问答系统.md) |
| 051 | OpenAPI契约测试平台 | React + TypeScript + Vite + Ant Design | Python / FastAPI | 进阶 | 8—10周 | [开题报告](开题报告/06-测试与质量/051-OpenAPI契约测试平台.md) | [完整功能清单](功能清单/06-测试与质量/051-OpenAPI契约测试平台.md) |
| 061 | 多租户权限验证平台 | Vue 3 + TypeScript + Vite + Element Plus | Java / Spring Boot | 挑战 | 10—12周 | [开题报告](开题报告/07-安全与隐私/061-多租户权限验证平台.md) | [完整功能清单](功能清单/07-安全与隐私/061-多租户权限验证平台.md) |
| 074 | 服务探测与告警平台 | React + TypeScript + Vite + Ant Design | Go / Gin | 进阶 | 8—10周 | [开题报告](开题报告/08-部署与运维/074-服务探测与告警平台.md) | [完整功能清单](功能清单/08-部署与运维/074-服务探测与告警平台.md) |
| 081 | 本地文件搜索工具 | Vue 3 + TypeScript + Vite + Element Plus | Rust / Tauri | 进阶 | 8—10周 | [开题报告](开题报告/09-桌面与开发工具/081-本地文件搜索工具.md) | [完整功能清单](功能清单/09-桌面与开发工具/081-本地文件搜索工具.md) |

</details>

<details>
<summary>按原有10个业务方向浏览</summary>

| 业务方向 | 选题数 | 原目录 |
| --- | ---: | --- |
| 校园服务 | 10 | [查看方向目录](开题报告/01-校园服务/目录.md) |
| 企业协作 | 10 | [查看方向目录](开题报告/02-企业协作/目录.md) |
| 交易与履约 | 10 | [查看方向目录](开题报告/03-交易与履约/目录.md) |
| 数据分析 | 10 | [查看方向目录](开题报告/04-数据分析/目录.md) |
| 人工智能与检索 | 10 | [查看方向目录](开题报告/05-人工智能与检索/目录.md) |
| 测试与质量 | 10 | [查看方向目录](开题报告/06-测试与质量/目录.md) |
| 安全与隐私 | 10 | [查看方向目录](开题报告/07-安全与隐私/目录.md) |
| 部署与运维 | 10 | [查看方向目录](开题报告/08-部署与运维/目录.md) |
| 桌面与开发工具 | 10 | [查看方向目录](开题报告/09-桌面与开发工具/目录.md) |
| 物联网与时空应用 | 10 | [查看方向目录](开题报告/10-物联网与时空应用/目录.md) |

</details>

## 补充资料

<details>
<summary>展开选题指南、模板与维护说明</summary>

[补充资料总目录](.github/resources/资料目录.md) · [开题报告模板](.github/resources/templates/开题报告模板.md)

[选题指南](.github/resources/docs/选题指南.md) · [技术栈选择](.github/resources/docs/技术栈选择指南.md) · [全部功能总览](.github/resources/docs/功能模块总览.md) · [报告修改说明](.github/resources/docs/学术使用与报告修改说明.md)

资料正文与模板集中在`.github/resources/`，旧docs和templates路径保留兼容入口及原章节锚点。

通用业务管理类采用若依Plus，配套Vue前端使用Vite、React前端使用Umi Max。专项Web题可采用Vue或React及TypeScript，桌面题保留Rust/Tauri、Python/PySide6等路线。详见[若依Plus开发约定](.github/resources/docs/若依Plus开发约定.md)。

基础、进阶、挑战的核心实现估算分别为6—8周、8—10周、10—12周，另留测试、论文和答辩时间。报告保留14周完整计划、参考资料与已知边界。

## 维护与上传

<details>
<summary>维护者：生成、检查与发布</summary>

脚本、测试与内部素材集中在`.github/maintenance/`，按下面的命令维护资料。

直接在GitHub或本地Markdown阅读器打开文档即可。重新生成和检查只需Python 3.10及以上，无第三方包；以下命令在仓库根目录执行：

```powershell
python .github/maintenance/scripts/build_catalog.py
python -m unittest discover -s .github/maintenance/tests -v
python .github/maintenance/scripts/check_repository.py
```

修改选题时编辑`.github/maintenance/catalog/topics.json`，首页分组维护`.github/maintenance/catalog/config.json`中的`homepage_groups`，再重新生成。发布前可运行`python .github/maintenance/scripts/package_repository.py`生成不含Git记录和缓存的ZIP。

- [GitHub上传与仓库介绍设置](.github/resources/docs/部署说明文档.md)
- [参考资料与核查记录](.github/resources/docs/参考资料与核查记录.md)
- [测试用例与测试报告](.github/resources/docs/测试用例与测试报告.md)
- [贡献指南](.github/resources/docs/贡献指南.md)

</details>

[更新日志](.github/resources/docs/更新日志.md) · [使用许可](LICENSE.md)

</details>

文档维护备注：maorongkang@gmail.com。
