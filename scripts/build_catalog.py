"""从选题素材生成可在 GitHub 阅读的目录与开题报告。"""

from __future__ import annotations

import argparse
import json
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.content_options import (
    frontend_for, frontend_sources, functional_modules_for, render_function_overview,
    render_full_function_sheet, render_function_scope, render_technology_guide,
    render_technology_options, scope_statistics, stack_keys_for,
    validate_complete_scope, validate_functional_modules, validate_options,
)

LEVELS = {2: "基础", 3: "进阶", 4: "挑战"}
CORE_WEEKS = {2: "6—8周", 3: "8—10周", 4: "10—12周"}
REQUIRED_SECTIONS = (
    "一、选题背景与意义", "二、国内外相关研究与现有方案",
    "三、研究目标与主要内容", "四、研究方法与技术路线",
    "五、数据库与接口初步设计", "六、重点难点与拟解决方法",
    "七、测试与评价方案", "八、进度安排", "九、预期成果",
    "十、参考资料", "十一、提交前需要补充的内容",
)


@dataclass(frozen=True)
class Topic:
    id: int
    title: str
    level: int
    problem: str
    roles: str
    modules: list[str]
    tables: str
    focus: str
    baseline: str
    evaluation: str
    data: str
    scope: str
    api: str
    approach: str
    stack: str = ""
    refs: list[str] = field(default_factory=list)
    stack_options: list[str] = field(default_factory=list)
    frontend: str = ""
    frontend_options: list[str] = field(default_factory=list)
    functional_modules: list[dict] = field(default_factory=list)
    additional_modules: list[dict] = field(default_factory=list)
    capabilities: list[str] = field(default_factory=list)
    framework: str = ""
    auxiliary_stack: str = ""
    project_kind: str = ""


def read_json(path: Path) -> object:
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)


def validate_project_name(topic: Topic, config: dict) -> None:
    kind = config["project_kinds"].get(topic.project_kind)
    if kind is None:
        raise ValueError(f"选题{topic.id}引用了未知选题形态。")
    if not topic.title.endswith(kind["suffix"]):
        raise ValueError(f"选题{topic.id}名称与选题形态（{kind['label']}）不一致。")
    if topic.project_kind != "management" and topic.title.endswith("管理系统"):
        raise ValueError(f"选题{topic.id}的非管理形态不能命名为管理系统。")


def load_catalog(root: Path = ROOT) -> tuple[dict, dict, list[Topic]]:
    config = read_json(root / "catalog/config.json")
    source_file = read_json(root / "catalog/sources.json")
    raw_topics = read_json(root / "catalog/topics.json")
    if not isinstance(config, dict) or not isinstance(source_file, dict):
        raise ValueError("目录配置或参考资料必须是对象。")
    if not isinstance(raw_topics, list):
        raise ValueError("选题素材必须是列表。")
    topics = [Topic(**item) for item in raw_topics]
    validate_catalog(config, source_file, topics)
    return config, source_file, topics


def validate_catalog(config: dict, source_file: dict, topics: list[Topic]) -> None:
    expected = config["expected_count"]
    if [topic.id for topic in topics] != list(range(1, expected + 1)):
        raise ValueError(f"选题编号必须从1到{expected}连续且按序排列。")
    if len({topic.title for topic in topics}) != expected:
        raise ValueError("存在重复选题题名。")
    if len({topic.approach for topic in topics}) != expected:
        raise ValueError("存在重复的具体实现路径，请为每题说明独立技术取舍。")
    if len(config["categories"]) != 10 or expected != 100:
        raise ValueError("本版目录应为10类、100题。")
    for topic in topics:
        validate_topic(topic, config, source_file["sources"])
    if not set(config["recommended"]).issubset({topic.id for topic in topics}):
        raise ValueError("推荐清单引用了不存在的选题。")


def validate_topic(topic: Topic, config: dict, sources: dict) -> None:
    text_fields = (topic.title, topic.problem, topic.roles, topic.focus,
                   topic.baseline, topic.evaluation, topic.data, topic.scope, topic.approach)
    if any(not isinstance(value, str) or not value.strip() for value in text_fields):
        raise ValueError(f"选题{topic.id}存在缺失的文字字段。")
    if any(char in topic.title for char in '/\\:*?"<>|'):
        raise ValueError(f"选题{topic.id}题名不能安全用作文件名。")
    validate_project_name(topic, config)
    if topic.level not in LEVELS or len(topic.modules) != 3:
        raise ValueError(f"选题{topic.id}的难度或研究模块不符合约定。")
    tables = parse_tables(topic)
    if len(tables) != 3 or any(len(fields) < 3 for _, fields in tables):
        raise ValueError(f"选题{topic.id}需要三张各含至少三个字段的核心表。")
    parts = topic.api.split("/")
    if len(parts) != 2 or not all(parts):
        raise ValueError(f"选题{topic.id}需要资源名与操作子资源。")
    category = category_for(topic, config)
    stack_key = topic.stack or category["stack"]
    if stack_key not in config["stacks"]:
        raise ValueError(f"选题{topic.id}引用了未知技术路线。")
    refs = category["sources"] + config["stacks"][stack_key]["sources"] + topic.refs
    if any(ref not in sources for ref in refs):
        raise ValueError(f"选题{topic.id}引用了不存在的参考资料。")
    validate_options(topic, config, sources)
    validate_functional_modules(topic)
    validate_complete_scope(topic, config)


def category_for(topic: Topic, config: dict) -> dict:
    return config["categories"][(topic.id - 1) // 10]


def stack_for(topic: Topic, config: dict) -> dict:
    return config["stacks"][topic.stack or category_for(topic, config)["stack"]]


def report_path(topic: Topic, config: dict) -> Path:
    category = category_for(topic, config)
    folder = f"{category['id']}-{category['name']}"
    return Path("开题报告") / folder / f"{topic.id:03d}-{topic.title}.md"


def function_path(topic: Topic, config: dict) -> Path:
    return Path("功能清单", *report_path(topic, config).parts[1:])


def parse_tables(topic: Topic) -> list[tuple[str, list[str]]]:
    rows = []
    for declaration in topic.tables.split(";"):
        name, fields = declaration.split(":", 1)
        rows.append((name, fields.split(",")))
    return rows


def distinct(values: Iterable[str]) -> list[str]:
    return list(dict.fromkeys(values))


def report_header(topic: Topic, config: dict) -> str:
    category = category_for(topic, config)
    return f"""# {topic.id:03d}｜{topic.title}

> 开题报告草案 · 软件工程本科 · {config['updated_at']}
>
> 本文描述拟开展的研究与开发，不代表系统已经完成或实验已经执行。学校、学生、导师与具体日期应在个人提交版中填写。

| 项目 | 内容 |
| --- | --- |
| 选题编号 | {topic.id:03d} |
| 所属方向 | {category['name']} |
| 选题形态 | {config['project_kinds'][topic.project_kind]['label']} |
| 预计难度 | {LEVELS[topic.level]} |
| 推荐后端或桌面实现 | {stack_for(topic, config)['label']} |
| 推荐前端或界面 | {frontend_for(topic, config)['label']} |
| 核心实现估算 | {CORE_WEEKS[topic.level]}，另留文档、测试与答辩时间 |
| 完整计划 | 14周，单人实施；需依基础与学校日程调整 |

[返回分类目录](目录.md) · [查看全部选题](../../README.md) · [报告修改说明](../../docs/学术使用与报告修改说明.md)

[打开本题完整功能清单](../../{function_path(topic, config).as_posix()})
"""


def render_background(topic: Topic) -> str:
    return f"""## {REQUIRED_SECTIONS[0]}

{topic.problem}本课题以“{topic.title}”为研究对象，面向{topic.roles}建立可演示、可追溯的处理过程。选题的应用意义在于把原先分散的输入、操作和结果关联起来，使处理依据能够被复核。

从软件工程角度，研究重点是将需求转为数据约束、操作边界和可执行测试。拟重点解决的问题为：{topic.focus}上述方案是否有效，应通过后文的对照和异常场景验证。

## {REQUIRED_SECTIONS[1]}

前期方案比较拟以“{topic.baseline}”作为基线。其优势是路径直观、便于建立参照结果；本研究将结合“{topic.problem}”所描述的情形，检验其适用边界，而不预先断言改进方案必然更好。

文末列出的官方文档、标准或研究论文作为技术依据与后续调研入口。拟按“问题场景—已有方法—适用条件—可验证不足”整理阅读笔记，并选择至少两个可比较方案。技术文档主要支持工程设计，不能代替学校要求的学术文献综述。本草案没有声称完成真实用户访谈、全面国内外文献检索或同类产品实测；正式开题前应补充与本题直接相关的近期学术文献及导师认可的综述。
"""


def render_research(topic: Topic, category: dict, stack: dict, config: dict) -> str:
    module_rows = "\n".join(
        f"| {index} | {module} | {parse_tables(topic)[index - 1][0]} |"
        for index, module in enumerate(topic.modules, start=1)
    )
    return f"""## {REQUIRED_SECTIONS[2]}

研究目标是完成满足本题边界的原型，并建立能独立复查的测试和对照记录。主要使用者为{topic.roles}，各角色可执行的操作应在需求阶段形成权限或职责矩阵。

| 序号 | 研究模块 | 主要关联数据 |
| --- | --- | --- |
{module_rows}

基本版本应串联上述三个模块：保留可追溯的输入，在受控规则下处理，输出可查询或导出的结果。{topic.scope}进阶内容只有在基本版本、异常处理和测试完成后再增加。

{render_function_scope(topic, config)}

## {REQUIRED_SECTIONS[3]}

采用需求分析、原型验证、对照实验和迭代实现相结合的方法。先用样例走通输入与预期结果，形成用例图、流程图和数据字典；再实现最小闭环，逐步加入关键规则和异常处理。

拟采用：{stack['detail']}

{render_technology_options(topic, config)}

本题具体实现路径：{topic.approach}

本方向的实施方法：{category['method']}

数据准备方案：{topic.data}样例应包含正常、边界与错误情况，并记录生成方法、来源许可和版本。可行性先通过小规模原型验证；若外部依赖、资源或数据不足，保留基线和本地样例缩减规模，不使用未经验证的替代结论。
"""


def render_interface(topic: Topic, stack: dict) -> str:
    resource, action = topic.api.split("/")
    if stack["mode"] in ("tauri", "qt"):
        binding = ("命令由前端通过Tauri调用，Rust端负责最终校验。" if stack["mode"] == "tauri"
                   else "界面通过PySide6信号与槽调用独立Python业务服务，耗时操作在工作线程中执行。")
        api_text = f"""本地工具采用受控命令调用，不为单机功能额外开放HTTP端口。以下为内部命令初稿：

| 命令 | 输入与职责 |
| --- | --- |
| `list_{resource.replace('-', '_')}` | 筛选条件与分页；读取当前用户授权目录内的记录 |
| `create_{resource.replace('-', '_')}` | 校验输入与目录边界，创建操作或分析记录 |
| `create_{action.replace('-', '_')}` | 接收目标记录ID和操作参数，执行本题关键规则并返回可复核结果 |

{binding}仅在确有多用户协作需求时再单独设计HTTP服务。"""
    else:
        api_text = f"""以下REST接口为初稿，正式实现时再补全请求响应Schema、错误码和对象级权限：

| 方法与路径 | 输入与职责 |
| --- | --- |
| `GET /api/v1/{resource}` | 筛选条件与分页；仅返回有权访问的记录 |
| `POST /api/v1/{resource}` | 接收核心业务字段，创建记录或登记待处理对象 |
| `POST /api/v1/{resource}/{{id}}/{action}` | 接收目标ID和操作参数，执行本题关键处理并保存结果 |

创建成功使用201，后台任务受理使用202，状态冲突使用409。错误响应使用统一的中文说明；身份与租户信息从服务端会话取得，不能信任客户端自行指定的归属。"""
        if stack.get("framework") == "ruoyi_plus":
            api_text = api_text.rsplit("\n\n", 1)[0] + (
                "\n\n业务路径按选定框架版本的请求封装落地，沿用R响应的code、msg、data字段和框架分页对象；"
                "统一处理认证、权限与业务异常，身份和租户归属从服务端取得。"
                "详见[若依Plus开发约定](../../docs/若依Plus开发约定.md)。")
    return api_text


def render_design(topic: Topic, stack: dict) -> str:
    table_rows = "\n".join(
        f"| `{name}` | {', '.join(f'`{item}`' for item in fields)} |"
        for name, fields in parse_tables(topic)
    )
    fields_note = ("主键、审计字段和实体基类沿用选定若依Plus版本的约定，业务字段、外键与唯一索引在详细设计阶段确认。"
                   if topic.framework == "ruoyi_plus" else
                   "所有实体拟补充主键`id`、创建时间`created_at`和更新时间`updated_at`，实际字段类型、外键与唯一索引在详细设计阶段确认。")
    return f"""## {REQUIRED_SECTIONS[4]}

核心逻辑实体暂定如下。{fields_note}

| 表名 | 关键业务字段 |
| --- | --- |
{table_rows}

表中`*_id`用于表达对象关联，常用筛选字段和关联字段应结合查询计划建立索引。涉及数量、余额或状态一致性的操作，需要把业务变化与事件记录放在同一事务或明确的补偿流程中；金额采用定点数，不使用浮点数结算。这里提供逻辑模型，不表示迁移文件已经实现。

{render_interface(topic, stack)}

本题在数据与操作层共同落实的约束为：{topic.focus}
"""


def render_validation(topic: Topic) -> str:
    return f"""## {REQUIRED_SECTIONS[5]}

最需要验证的技术问题是：{topic.focus}拟先编写能够暴露该问题的最小反例，再实现规则和回归用例，避免仅在正常路径中验证。

另一个难点是让对照公平且过程可复现。拟固定输入数据、版本、参数与运行环境，分别保留基线和改进方案的输出；不能运行的样例计入失败记录，不从结果中随意剔除。性能改进应同时说明正确性、资源消耗和复杂度的代价。

## {REQUIRED_SECTIONS[6]}

本题专项评价计划：{topic.evaluation}

对照方法为“{topic.baseline}”。所有指标均为拟测量项目，草案不填写预先编造的精度、性能增幅或用户满意度。

| 测试层次 | 拟验证内容 | 证据形式 |
| --- | --- | --- |
| 单元与规则 | 本题关键约束、边界值、无效输入 | 输入、预期结果、实际结果 |
| 集成与流程 | 三个模块串联、重复操作、失败恢复 | 接口或命令记录、数据快照 |
| 权限与数据 | 角色或目录边界、敏感信息处理 | 正反向用例与脱敏日志 |
| 对照与性能 | 相同数据条件下的指标与资源占用 | 运行配置、原始数据和比较表 |

基础验收拟要求约定的核心业务用例通过，关键约束反例不得被错误接受，导出材料不含凭据。若使用模型，保留测试集不得参与调参；若使用仿真数据，应在结论中说明其与真实场景的差异。结果不达预期时分析原因并据实报告，不删除失败实验。
"""


def render_schedule(topic: Topic) -> str:
    return f"""## {REQUIRED_SECTIONS[7]}

以下为相对周次，待学校日程明确后换成具体日期。预计单人每周投入约15—20小时，工作量估算需随个人基础调整。

| 周次 | 工作内容 | 阶段产物 |
| --- | --- | --- |
| 第1—2周 | 确认“{topic.problem}”对应的需求，阅读相关资料并核对数据来源 | 需求清单、阅读笔记、开题修订稿 |
| 第3—4周 | 设计{topic.modules[0]}及整体数据关系，完成最小原型 | 原型、表与接口草案、基线用例 |
| 第5—7周 | 实现{topic.modules[1]}，补充关键规则与错误处理 | 可运行主流程与单元测试 |
| 第8—9周 | 实现{topic.modules[2]}，完成集成与记录导出 | 功能原型、集成测试证据 |
| 第10—11周 | 按专项评价计划开展对照，修复失败与边界问题 | 原始结果、回归记录、比较分析 |
| 第12—13周 | 完成论文、部署说明和用户手册，复查引用与图表 | 论文草稿、完整交付文档 |
| 第14周 | 依据导师意见修改，演练答辩与复现流程 | 论文定稿、演示材料与代码版本 |

## {REQUIRED_SECTIONS[8]}

预期形成“{topic.title}”的可运行原型、带版本的源代码、可复现样例数据、关键约束测试及对照结果。文档包括需求、设计、数据库、接口或命令、测试、部署与使用说明；毕业论文依据真实实现与实验结果撰写。

GitHub展示版拟包含清晰的安装步骤、示例配置、演示截图或录像、数据来源说明和已知限制。能否体现改进以实际对照为依据；即使对照未显著提升，也应保留完整结果并解释适用条件。
"""


def render_references(topic: Topic, config: dict, source_file: dict) -> str:
    category = category_for(topic, config)
    stack = stack_for(topic, config)
    refs = distinct(topic.refs + category["sources"] + stack["sources"]
                    + frontend_sources(frontend_for(topic, config), config))
    rows = "\n".join(
        f"{index}. [{source_file['sources'][key]['title']}]"
        f"({source_file['sources'][key]['url']})，"
        f"{source_file['sources'][key]['kind']}，核查日期：{source_file['sources'][key].get('checked_at', source_file['checked_at'])}。"
        for index, key in enumerate(refs, start=1)
    )
    return f"""## {REQUIRED_SECTIONS[9]}

{rows}

以上为可核查的参考资料初表，未虚构中文期刊、作者、卷期或DOI。应根据实际阅读情况选用，并按学校格式补充近期学术文献、页码及引用位置。网页文档可能更新，实现时需记录采用的具体版本。

## {REQUIRED_SECTIONS[10]}

- 补充学校表头、姓名学号、导师、日期、字数与引用格式要求。
- 用本人访谈、观察或材料分析修订问题描述，说明真实数据是否可取得。
- 将初步表与接口设计细化为实际方案，确认样本规模、设备条件与验收标准。
- 补齐本人实际阅读的国内外学术资料，把技术资料与研究论文分别引用。
- 记录工具辅助范围，按学校要求说明使用情况；实现、实验和结论由本人核实。

文档维护备注：maorongkang@gmail.com。
"""


def render_report(topic: Topic, config: dict, source_file: dict) -> str:
    category = category_for(topic, config)
    stack = stack_for(topic, config)
    return "\n".join((
        report_header(topic, config), render_background(topic),
        render_research(topic, category, stack, config),
        render_design(topic, stack), render_validation(topic),
        render_schedule(topic), render_references(topic, config, source_file),
    ))


def topic_table(topics: list[Topic], config: dict, relative_to: Path = Path()) -> str:
    rows = ["| 编号 | 选题与开题报告 | 后端或桌面可选（首项推荐） | 难度 | 核心实现估算 |",
            "| --- | --- | --- | --- | --- |"]
    for topic in topics:
        path = report_path(topic, config).relative_to(relative_to).as_posix()
        choices = " / ".join(config["stacks"][key]["short"] for key in stack_keys_for(topic, config))
        rows.append(f"| {topic.id:03d} | [{topic.title}]({path}) | "
                    f"{choices} | {LEVELS[topic.level]} | "
                    f"{CORE_WEEKS[topic.level]} |")
    return "\n".join(rows)


def render_readme(topics: list[Topic], config: dict) -> str:
    stats = scope_statistics(topics, config)
    lines = ["# 软件工程毕设：100个选题与开题报告", "",
             f"面向软件工程本科的选题与方案合集。收录{len(config['ruoyi_general_ids'])}个业务管理系统和{len(topics)-len(config['ruoyi_general_ids'])}个应用、分析、平台、工具、助手等专项选题，分为10个方向，每题附独立开题报告与完整功能清单。", "",
             f"版本 **{config['version']}** · 内容核查日期 **{config['updated_at']}** · 文档采用 **CC BY 4.0** · [GitHub仓库]({config['repository_url']}) · [版本下载]({config['repository_url']}/releases)", "",
             "> 仓库交付的是选题方案与开题报告草案。各系统源码、用户调研和实验结果需选题者自行完成；提交学校前按本校模板、导师意见及实际研究修改。", "",
             "## 先从哪里看", "",
             "1. 阅读[选题指南](docs/选题指南.md)，按基础、时间和数据条件缩小范围。",
             "2. 从下面的推荐表或完整分类目录打开报告。",
             "3. 查看[具体功能模块](docs/功能模块总览.md)与[技术栈选择指南](docs/技术栈选择指南.md)，再按[修改说明](docs/学术使用与报告修改说明.md)完善个人报告。", "",
             "专项Web课题可选择 **Vue 3 + TypeScript + Vite** 或 **React + TypeScript + Vite**。Vue组件库可选 **Element Plus / Ant Design Vue / Naive UI**，React可选 **Ant Design**；通用管理类采用下述若依配套方案。", "",
             "通用业务管理类统一采用 **若依 Plus（RuoYi-Vue-Plus）**；配套Vue前端使用Vite，配套React前端使用Umi Max。算法、测试、桌面与仿真类保留专项路线，具体范围和二次开发方式见[若依Plus开发约定](docs/若依Plus开发约定.md)。", "",
             f"每题列出 **{stats['min_modules']}—{stats['max_modules']}个模块、{stats['min_features']}—{stats['max_features']}个功能点**，区分必做与可选扩展，附独立的完整功能清单，写明页面、参与角色、输入输出和验收条件。范围以各题说明为准。", "",
             "## 优先考虑的10题", "",
             "这份推荐综合了单人可完成性、可复现性和答辩展示空间，是编辑判断，不是学校评分或就业保证。", "",
             topic_table([topic for topic in topics if topic.id in config['recommended']], config), "",
             "难度：基础侧重完整业务闭环；进阶增加状态、并发或评测设计；挑战需要较扎实的系统或算法基础。周期只估计核心实现，完整计划均另留测试、论文和答辩时间。", "",
             "## 100题完整目录", ""]
    for category in config["categories"]:
        chosen = [topic for topic in topics if category_for(topic, config) == category]
        folder = f"开题报告/{category['id']}-{category['name']}/目录.md"
        lines.extend((f"### {category['id']} · {category['name']}", "",
                      f"[查看本类10题]({folder})", "", topic_table(chosen, config), ""))
    lines.extend(("## 维护与上传", "",
                  "直接在GitHub或本地Markdown阅读器打开文档即可。重新生成和检查只需Python 3.10及以上，无第三方包；以下命令在仓库根目录执行：", "",
                  "```powershell", "python scripts/build_catalog.py", "python -m unittest discover -s tests -v",
                  "python scripts/check_repository.py", "```", "",
                  "修改选题时编辑`catalog/topics.json`，不要直接修改会被重建覆盖的报告。发布前可运行`python scripts/package_repository.py`生成不含Git记录和缓存的ZIP。", "",
                  "- [GitHub上传与仓库介绍设置](docs/部署说明文档.md)",
                  "- [参考资料与核查记录](docs/参考资料与核查记录.md)",
                  "- [测试用例与测试报告](docs/测试用例与测试报告.md)",
                  "- [贡献指南](docs/贡献指南.md) · [更新日志](docs/更新日志.md) · [使用许可](LICENSE.md)", "",
                  "文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def render_source_index(source_file: dict) -> str:
    lines = ["# 参考资料与核查记录", "",
             f"资料为官方文档、标准、原始研究论文或项目官方仓库。默认核查日期为{source_file['checked_at']}，新增资料按各行日期记录。核查方式为访问网页并确认题名与相关主题，不代表已运行相应软件或复现论文。", "",
             "这些资料用于技术路线论证。推荐范围、难度和周期为本仓库的方案判断，不由引用资料背书；正式文献综述还应补充本人实际阅读的学术文献。", "",
             "| 标识 | 资料 | 类型 | 核查日期 |", "| --- | --- | --- | --- |"]
    for key, source in source_file["sources"].items():
        lines.append(f"| `{key}` | [{source['title']}]({source['url']}) | {source['kind']} | {source.get('checked_at', source_file['checked_at'])} |")
    lines.extend(("", "## 当前选题判断", "",
                  "GitHub的年度报告可作为生态观察入口；RAGFlow、Docling等项目可用于了解已有实现的范围。它们不能证明某题一定能通过答辩，也不能替代需求分析。", "",
                  "本合集优先选择能形成业务闭环、能够获得或合成测试数据、具有明确基线与失败场景的课题。AI作为部分选题的可选能力；对接复杂外部服务前，先保证不依赖该服务的基本演示能够完成。", "",
                  "引用开源项目时只将其作为调研对象或依赖来源，不把他人实现描述成个人成果。网页版本随时可能变化，实施时应固定依赖版本并补充版本依据。", "",
                  "文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def expected_outputs(root: Path = ROOT) -> dict[Path, str]:
    config, source_file, topics = load_catalog(root)
    outputs = {Path("README.md"): render_readme(topics, config),
               Path("docs/参考资料与核查记录.md"): render_source_index(source_file),
               Path("docs/技术栈选择指南.md"): render_technology_guide(config, source_file)}
    function_rows = [(f"{topic.id:03d} {topic.title}", "../" + report_path(topic, config).as_posix(),
                      "../" + function_path(topic, config).as_posix(),
                      functional_modules_for(topic, config)) for topic in topics]
    outputs[Path("docs/功能模块总览.md")] = render_function_overview(function_rows)
    for topic in topics:
        outputs[report_path(topic, config)] = render_report(topic, config, source_file)
        outputs[function_path(topic, config)] = render_full_function_sheet(
            topic, config, "../../" + report_path(topic, config).as_posix())
    for category in config["categories"]:
        chosen = [topic for topic in topics if category_for(topic, config) == category]
        folder = report_path(chosen[0], config).parent
        outputs[folder / "目录.md"] = (
            f"# {category['id']} · {category['name']}\n\n"
            "[返回全部选题](../../README.md)\n\n"
            f"{topic_table(chosen, config, folder)}\n\n"
            "每份报告均为开题阶段草案；周期为核心实现估算，完整进度与修改要求见报告正文。\n"
        )
    return outputs


def write_outputs(root: Path = ROOT) -> int:
    outputs = expected_outputs(root)
    for relative_path, content in outputs.items():
        target = root / relative_path
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open("w", encoding="utf-8", newline="\n") as stream:
            stream.write(content)
    return len(outputs)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.parse_args()
    try:
        count = write_outputs()
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"内容生成失败：{error}")
        return 1
    print(f"已生成{count}份文档，其中包含100份开题报告与100份完整功能清单。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
