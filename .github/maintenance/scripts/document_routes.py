"""集中补充资料，并为已发布的文件地址与章节保留入口。"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path, PurePosixPath

MANIFEST_PATH = Path(".github/maintenance/catalog/legacy_documents.json")
RESOURCE_INDEX_PATH = Path(".github/resources/资料目录.md")


def validate_document_route(route: dict) -> None:
    legacy = PurePosixPath(route["legacy_path"])
    canonical = PurePosixPath(route["canonical_path"])
    for path in (legacy, canonical):
        if path.is_absolute() or ".." in path.parts or "\\" in str(path) or ":" in str(path):
            raise ValueError("资料路径必须位于仓库内。")
    if len(legacy.parts) != 2 or legacy.parts[0] not in {"docs", "templates"}:
        raise ValueError("旧资料路径必须属于docs或templates目录。")
    if canonical.parts[:3] != (".github", "resources", legacy.parts[0]) or canonical.suffix != ".md":
        raise ValueError("资料正文必须位于统一资料目录。")
    if route["category"] not in {"选题与使用", "模板", "项目维护"}:
        raise ValueError("资料分类不正确。")
    headings = route["headings"]
    if not headings or any(not re.fullmatch(r"#{1,6} .+", item["text"]) or not item["anchor"] for item in headings):
        raise ValueError("旧资料必须保留合法的章节信息。")
    if len({item["anchor"] for item in headings}) != len(headings):
        raise ValueError("旧资料章节锚点存在重复。")


def load_document_routes(root: Path) -> list[dict]:
    manifest = json.loads((root / MANIFEST_PATH).read_text(encoding="utf-8"))
    if manifest.get("format_version") != 1 or not manifest.get("documents"):
        raise ValueError("资料兼容清单格式不正确。")
    routes = manifest["documents"]
    for route in routes:
        validate_document_route(route)
    for key in ("legacy_path", "canonical_path"):
        if len({route[key].casefold() for route in routes}) != len(routes):
            raise ValueError("资料兼容清单存在重复路径。")
    return routes


def render_legacy_document(route: dict) -> str:
    relative = Path(os.path.relpath(route["canonical_path"], Path(route["legacy_path"]).parent)).as_posix()
    lines = [route["headings"][0]["text"], "",
             f"> 本页保留原有文件与章节链接。资料正文已统一整理，请[打开完整资料]({relative})。", ""]
    for index, heading in enumerate(route["headings"]):
        if index:
            lines.extend((heading["text"], ""))
        lines.extend((f"[查看对应章节]({relative}#{heading['anchor']})", ""))
    lines.extend(("文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def render_resource_index(routes: list[dict]) -> str:
    lines = ["# 补充资料目录", "", "[返回选题目录](../../README.md)", "",
             "选题说明、报告模板与维护文档集中在这里。旧docs和templates地址保留兼容入口及原章节链接。", ""]
    for category in ("选题与使用", "模板", "项目维护"):
        lines.extend((f"## {category}", "", "| 资料 | 阅读入口 |", "| --- | --- |"))
        for route in routes:
            if route["category"] != category:
                continue
            title = Path(route["canonical_path"]).stem
            relative = Path(os.path.relpath(route["canonical_path"], RESOURCE_INDEX_PATH.parent)).as_posix()
            lines.append(f"| {title} | [打开资料]({relative}) |")
        lines.append("")
    lines.extend(("文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def document_resource_outputs(root: Path) -> dict[Path, str]:
    routes = load_document_routes(root)
    outputs = {Path(route["legacy_path"]): render_legacy_document(route) for route in routes}
    outputs[RESOURCE_INDEX_PATH] = render_resource_index(routes)
    return outputs
