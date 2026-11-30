"""生成首页的类型导航，保证所有选题恰好归入一组。"""

from __future__ import annotations

from collections import Counter
from typing import TYPE_CHECKING, Callable

if TYPE_CHECKING:
    from scripts.build_catalog import Topic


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
