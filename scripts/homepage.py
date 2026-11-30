"""生成首页的类型导航，保证所有选题恰好归入一组。"""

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
SEARCH_INDEX_PATH = "docs/技术栈与难度索引.md"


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
    lines = ["# 技术栈与难度索引", "", "[返回仓库首页](../README.md)", "",
             "按每题当前推荐技术与难度查找。一个选题可同时出现在后端、前端和难度索引中，数量分别统计；候选和辅助技术见对应报告。", "",
             "Java包含若依Plus；Python包含对应的Web、桌面和仿真路线。Vue和React按当前推荐界面归类，PySide6为Python原生桌面界面。", "",
             "预计开发周期为单人核心功能估算，另留测试、论文与答辩时间，完整14周计划见报告。", "", navigation, ""]
    for group in groups:
        lines.extend((f"## {group['label']}", "",
                      f"{group['dimension']} · 共{len(group['topics'])}题。", "",
                      render_table(group["topics"]), ""))
    lines.extend(("[返回仓库首页](../README.md)", "", "文档维护备注：maorongkang@gmail.com。", ""))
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
