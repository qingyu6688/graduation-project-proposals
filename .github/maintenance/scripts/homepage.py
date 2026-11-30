"""生成首页类型导航及技术、难度与组合查找索引。"""

from __future__ import annotations

from collections import Counter
from typing import TYPE_CHECKING, Callable

from scripts.content_options import frontend_for, stack_key_for

if TYPE_CHECKING:
    from scripts.build_catalog import Topic


BACKEND_INDEXES = (
    ("java", "Java", {"java", "ruoyi_plus"}),
    ("python", "Python", {"python", "django", "python_desktop", "iot"}),
    ("nodejs", "Node.js", {"node"}),
    ("go", "Go", {"go"}),
    ("c", "C#", {"dotnet"}),
    ("rust", "Rust", {"rust"}),
)
FRONTEND_INDEXES = (
    ("vue", "Vue", "vue"),
    ("react", "React", "react"),
    ("pyside6", "PySide6", "qt"),
)
SEARCH_INDEX_PATH = ".github/resources/docs/技术栈与难度索引.md"
COMBINATION_INDEX_PATH = ".github/resources/docs/技术栈与难度组合索引.md"


def build_index_groups(topics: list[Topic], config: dict, levels: dict[int, str]) -> list[dict]:
    groups = []
    for key, label, stacks in BACKEND_INDEXES:
        selected = [topic for topic in topics if stack_key_for(topic, config) in stacks]
        if selected:
            groups.append({"key": key, "label": label, "dimension": "后端 / 核心技术", "topics": selected})
    for key, label, framework in FRONTEND_INDEXES:
        selected = [topic for topic in topics if frontend_for(topic, config)["framework"] == framework]
        if selected:
            groups.append({"key": key, "label": label, "dimension": "前端 / 界面", "topics": selected})
    for level, label in levels.items():
        selected = [topic for topic in topics if topic.level == level]
        if selected:
            groups.append({"key": label, "label": label, "dimension": "难度", "topics": selected})
    return groups


def render_quick_index(groups: list[dict]) -> str:
    lines = ["## 按技术栈和难度快速查找", "",
             "按每题当前推荐方案统计；同一选题可出现在后端、前端和难度索引中。点击入口直接查看匹配选题及两份资料链接，候选和辅助技术见报告。", "",
             "| 查找方式 | 快速入口（题数） |", "| --- | --- |"]
    for dimension in dict.fromkeys(group["dimension"] for group in groups):
        links = [f"[{group['label']}（{len(group['topics'])}）]({SEARCH_INDEX_PATH}#{group['key']})"
                 for group in groups if group["dimension"] == dimension]
        lines.append(f"| {dimension} | {' · '.join(links)} |")
    return "\n".join(lines) + "\n"


def render_search_index(groups: list[dict], render_table: Callable[[list[Topic]], str]) -> str:
    navigation = " · ".join(f"[{group['label']}（{len(group['topics'])}）](#{group['key']})" for group in groups)
    lines = ["# 技术栈与难度索引", "", "[返回仓库首页](../../../README.md)", "",
             "按每题当前推荐技术与难度查找。一个选题可同时出现在后端、前端和难度索引中，数量分别统计；候选和辅助技术见对应报告。", "",
             "Java包含若依Plus；Python包含对应的Web、桌面和仿真路线。Vue和React按当前推荐界面归类，PySide6为Python原生桌面界面。", "",
             "预计开发周期为单人核心功能估算，另留测试、论文与答辩时间，完整14周计划见报告。", "", navigation, ""]
    lines.append(render_index_sections(groups, render_table))
    lines.extend(("[返回仓库首页](../../../README.md)", "", "文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def render_index_sections(groups: list[dict], render_table: Callable[[list[Topic]], str]) -> str:
    lines = []
    for group in groups:
        lines.extend((f"## {group['label']}", "",
                      f"{group['dimension']} · 共{len(group['topics'])}题。", "",
                      render_table(group["topics"]), ""))
    return "\n".join(lines)


def build_combination_groups(index_groups: list[dict]) -> list[dict]:
    backends = [group for group in index_groups if group["dimension"] == "后端 / 核心技术"]
    frontends = [group for group in index_groups if group["dimension"] == "前端 / 界面"]
    difficulties = [group for group in index_groups if group["dimension"] == "难度"]
    groups = []
    for backend in backends:
        for frontend in frontends:
            frontend_ids = {topic.id for topic in frontend["topics"]}
            for difficulty in difficulties:
                difficulty_ids = {topic.id for topic in difficulty["topics"]}
                selected = [topic for topic in backend["topics"]
                            if topic.id in frontend_ids and topic.id in difficulty_ids]
                if selected:
                    groups.append({
                        "key": backend["key"] + frontend["key"] + difficulty["key"],
                        "label": f"{backend['label']}＋{frontend['label']}＋{difficulty['label']}",
                        "backend": backend["label"], "frontend": frontend["label"],
                        "difficulty": difficulty["label"], "dimension": "三个条件同时匹配",
                        "topics": selected,
                    })
    return groups


def build_typed_combination_groups(topics: list[Topic], config: dict, combinations: list[dict]) -> list[dict]:
    groups = []
    for kind in config["homepage_groups"]:
        identifiers = {topic.id for topic in topics_for_homepage_group(topics, kind)}
        for combination in combinations:
            selected = [topic for topic in combination["topics"] if topic.id in identifiers]
            if selected:
                groups.append({
                    **combination, "key": kind["label"] + combination["key"],
                    "label": f"{kind['label']}＋{combination['label']}",
                    "topic_type": kind["label"], "dimension": "四个条件同时匹配", "topics": selected,
                })
    return groups


def render_combination_navigation(
    groups: list[dict], levels: dict[int, str], target: str = COMBINATION_INDEX_PATH,
) -> str:
    labels = list(levels.values())
    typed = bool(groups and "topic_type" in groups[0])
    fields = ["topic_type", "backend", "frontend"] if typed else ["backend", "frontend"]
    headers = (["选题类型"] if typed else []) + ["后端 / 核心", "前端 / 界面"] + labels
    title = "按选题类型、技术栈和难度组合查找" if typed else "按技术栈和难度组合查找"
    conditions = "选题类型、推荐后端、前端与难度" if typed else "推荐后端、前端与难度"
    lines = [f"## {title}", "",
             f"同时匹配{conditions}，点击题数直接查看对应选题。0题表示当前推荐方案暂无匹配项，其他候选方案见报告。", "",
             "| " + " | ".join(headers) + " |", "| " + " | ".join("---" for _ in headers) + " |"]
    rows = dict.fromkeys(tuple(group[field] for field in fields) for group in groups)
    selections = {tuple(group[field] for field in fields) + (group["difficulty"],): group for group in groups}
    for row in rows:
        cells = []
        for label in labels:
            group = selections.get(row + (label,))
            cells.append(f"[{len(group['topics'])}题]({target}#{group['key']})" if group else "0题")
        lines.append("| " + " | ".join((*row, *cells)) + " |")
    return "\n".join(lines) + "\n"


def render_combination_index(
    groups: list[dict], levels: dict[int, str], render_table: Callable[[list[Topic]], str],
    *, typed_groups: list[dict] | None = None,
) -> str:
    active_groups = groups if typed_groups is None else typed_groups
    count = sum(len(group["topics"]) for group in active_groups)
    conditions = "后端、界面与难度" if typed_groups is None else "选题类型、后端、界面与难度"
    lines = ["# 选题类型、技术栈与难度组合索引", "",
             "[返回仓库首页](../../../README.md) · [单项技术栈与难度索引](技术栈与难度索引.md)", "",
             f"按当前{conditions}同时匹配，共{len(active_groups)}种有效组合，覆盖{count}个选题，每题对应一个组合。", "",
             "Java包含若依Plus；Python包含对应Web、桌面与仿真路线。桌面选题按本地核心与界面技术归类。开发周期为单人核心功能估算，完整14周计划见报告。", "",
             render_combination_navigation(active_groups, levels, target=""),
             render_index_sections(active_groups, render_table)]
    if typed_groups is not None:
        lines.extend(("## 不限选题类型的组合", "", "原三条件入口和章节地址保留，可按技术搭配与难度查看全部类型。", "",
                      render_combination_navigation(groups, levels, target=""),
                      render_index_sections(groups, render_table)))
    lines.extend(("[返回仓库首页](../../../README.md)", "", "文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def topics_for_homepage_group(topics: list[Topic], group: dict) -> list[Topic]:
    if "project_kind" in group:
        return [topic for topic in topics if topic.project_kind == group["project_kind"]]
    identifiers = set(group["topic_ids"])
    return [topic for topic in topics if topic.id in identifiers]


def validate_group_selector(group: dict, config: dict, identifiers: set[int]) -> None:
    for key in ("key", "label", "description"):
        value = group.get(key)
        if not isinstance(value, str) or not value.strip() or "\n" in value:
            raise ValueError(f"首页类型缺少合法的{key}。")
    has_kind = "project_kind" in group
    has_ids = "topic_ids" in group
    if has_kind == has_ids:
        raise ValueError(f"首页类型{group['label']}必须选择一种归类规则。")
    if has_kind and group["project_kind"] not in config["project_kinds"]:
        raise ValueError(f"首页类型{group['label']}引用了未知选题形态。")
    if has_ids:
        values = group["topic_ids"]
        if not isinstance(values, list) or not values:
            raise ValueError(f"首页类型{group['label']}缺少选题编号。")
        if len(values) != len(set(values)):
            raise ValueError(f"首页类型{group['label']}存在重复编号。")
        if set(values) - identifiers:
            raise ValueError(f"首页类型{group['label']}引用了未知选题编号。")


def validate_homepage_groups(topics: list[Topic], config: dict) -> None:
    groups = config.get("homepage_groups")
    if not isinstance(groups, list) or not groups:
        raise ValueError("首页必须配置类型导航。")
    identifiers = {topic.id for topic in topics}
    for group in groups:
        validate_group_selector(group, config, identifiers)
    if len({group["key"] for group in groups}) != len(groups):
        raise ValueError("首页类型标识存在重复。")
    if len({group["label"] for group in groups}) != len(groups):
        raise ValueError("首页类型名称存在重复。")
    counts: Counter[int] = Counter()
    for group in groups:
        selected = topics_for_homepage_group(topics, group)
        if not selected:
            raise ValueError(f"首页类型{group['label']}没有可展示的选题。")
        counts.update(topic.id for topic in selected)
    if any(count > 1 for count in counts.values()):
        raise ValueError("首页类型之间存在重复归类。")
    if set(counts) != identifiers:
        raise ValueError("首页类型遗漏了选题。")


def render_type_navigation(topics: list[Topic], config: dict) -> str:
    lines = ["## 按类型浏览", "",
             "点击类型跳转到对应目录；每个选题右侧均可直接打开开题报告和完整功能清单。", "",
             "| 类型 | 选题数 | 主要内容 |", "| --- | ---: | --- |"]
    for group in config["homepage_groups"]:
        count = len(topics_for_homepage_group(topics, group))
        label = group["label"]
        lines.append(f"| [{label}](#{label}) | {count} | {group['description']} |")
    return "\n".join(lines) + "\n"


def render_grouped_catalog(
    topics: list[Topic], config: dict, render_table: Callable[[list[Topic]], str],
) -> str:
    lines = []
    for group in config["homepage_groups"]:
        selected = topics_for_homepage_group(topics, group)
        lines.extend((f"## {group['label']}", "", f"共{len(selected)}题。{group['description']}", "",
                      render_table(selected), ""))
    return "\n".join(lines)


def render_direction_index(topics: list[Topic], config: dict) -> str:
    lines = ["| 业务方向 | 选题数 | 原目录 |", "| --- | ---: | --- |"]
    for index, category in enumerate(config["categories"]):
        count = sum((topic.id - 1) // 10 == index for topic in topics)
        target = f"开题报告/{category['id']}-{category['name']}/目录.md"
        lines.append(f"| {category['name']} | {count} | [查看方向目录]({target}) |")
    return "\n".join(lines)
