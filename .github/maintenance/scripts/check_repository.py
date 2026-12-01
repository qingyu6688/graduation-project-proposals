"""检查选题数量、生成一致性、Markdown格式与内部链接。"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

MAINTENANCE_ROOT = Path(__file__).resolve().parents[1]
ROOT = MAINTENANCE_ROOT.parents[1]
if str(MAINTENANCE_ROOT) not in sys.path:
    sys.path.insert(0, str(MAINTENANCE_ROOT))

from scripts.build_catalog import REQUIRED_SECTIONS, expected_outputs, load_catalog

IGNORED_PARTS = {".git", "dist", ".venv", "__pycache__", "node_modules", ".playwright-mcp", "coverage"}
LINK_PATTERN = re.compile(r"\[[^\]\n]*\]\((<[^>]+>|[^)\n]+)\)")


def visible_markdown(content: str) -> str:
    """忽略代码围栏和行内代码，避免把演示语法当成实际链接。"""
    lines = []
    fence_character = ""
    fence_length = 0
    for line in content.splitlines():
        marker = re.match(r"^\s{0,3}(`{3,}|~{3,})(.*)$", line)
        if marker:
            token = marker.group(1)
            if not fence_character:
                fence_character, fence_length = token[0], len(token)
                continue
            if token[0] == fence_character and len(token) >= fence_length:
                if not marker.group(2).strip():
                    fence_character = ""
                    continue
        if not fence_character:
            lines.append(re.sub(r"(`+).*?\1", "", line))
    return "\n".join(lines)


def heading_anchors(content: str) -> set[str]:
    anchors = set()
    for line in visible_markdown(content).splitlines():
        match = re.match(r"^#{1,6}\s+(.+?)\s*#*\s*$", line)
        if not match:
            continue
        text = match.group(1).strip().lower()
        base = re.sub(r"[^\w\- ]", "", text).replace(" ", "-")
        anchor = base
        suffix = 1
        while anchor in anchors:
            anchor = f"{base}-{suffix}"
            suffix += 1
        anchors.add(anchor)
    return anchors


def check_target(source: Path, target: str, root: Path) -> str | None:
    target = target.strip()
    if target.startswith("<") and target.endswith(">"):
        target = target[1:-1]
    parsed = urlsplit(target)
    if parsed.scheme or parsed.netloc:
        return None
    path_text = unquote(parsed.path)
    if path_text.startswith("/"):
        destination = (root / path_text.lstrip("/")).resolve()
    elif path_text:
        destination = (source.parent / path_text).resolve()
    else:
        destination = source.resolve()
    if not destination.is_relative_to(root.resolve()):
        return f"链接越出仓库：{target}"
    if not destination.exists():
        return f"链接目标不存在：{target}"
    if parsed.fragment and destination.suffix.lower() == ".md":
        fragment = unquote(parsed.fragment)
        if fragment not in heading_anchors(destination.read_text(encoding="utf-8")):
            return f"链接标题锚点不存在：{target}"
    return None


def check_markdown(path: Path, root: Path) -> list[str]:
    content = path.read_text(encoding="utf-8")
    errors = []
    relative = path.relative_to(root).as_posix()
    if not content.endswith("\n") or "\r" in content or "\ufffd" in content:
        errors.append(f"{relative}：换行或编码不符合UTF-8/LF约定。")
    for number, line in enumerate(content.splitlines(), start=1):
        if line != line.rstrip():
            errors.append(f"{relative}:{number}：存在行尾空白。")
    for match in LINK_PATTERN.finditer(visible_markdown(content)):
        error = check_target(path, match.group(1), root)
        if error:
            errors.append(f"{relative}：{error}")
    return errors


def check_generation(root: Path, outputs: dict[Path, str]) -> list[str]:
    errors = []
    for relative, expected in outputs.items():
        path = root / relative
        if not path.is_file():
            errors.append(f"缺少生成文件：{relative.as_posix()}")
        elif path.read_text(encoding="utf-8") != expected:
            errors.append(f"生成内容不同步：{relative.as_posix()}，请重建文档。")
    managed_roots = {"开题报告", "功能清单"}
    report_outputs = {path for path in outputs if path.parts[0] in managed_roots}
    actual_reports = {path.relative_to(root) for folder in managed_roots
                      for path in (root / folder).rglob("*.md")}
    for extra in sorted(actual_reports - report_outputs):
        errors.append(f"存在未登记报告或旧文件：{extra.as_posix()}")
    return errors


def check_report_structure(outputs: dict[Path, str]) -> list[str]:
    errors = []
    for path, content in outputs.items():
        if path.parts[0] != "开题报告" or path.name == "目录.md":
            continue
        for heading in REQUIRED_SECTIONS:
            if content.count(f"## {heading}\n") != 1:
                errors.append(f"报告章节缺失或重复：{path.as_posix()}：{heading}")
    return errors


def check_function_traceability(outputs: dict[Path, str]) -> list[str]:
    errors = []
    pattern = re.compile(r"^- \[ \] (\d{3}-M\d{2}-F\d{2})：", re.MULTILINE)
    for path, content in outputs.items():
        if path.parts[0] != "功能清单":
            continue
        identifiers = pattern.findall(content)
        expected_prefix = path.name[:3] + "-"
        if not identifiers or len(identifiers) != len(set(identifiers)):
            errors.append(f"功能编号缺失或重复：{path.as_posix()}")
        if any(not value.startswith(expected_prefix) for value in identifiers):
            errors.append(f"功能编号引用了其他选题：{path.as_posix()}")
        report = Path("开题报告", *path.parts[1:])
        if set(pattern.findall(outputs.get(report, ""))) != set(identifiers):
            errors.append(f"完整功能清单与报告功能不一致：{path.as_posix()}")
    return errors


def check_repository(root: Path = ROOT) -> list[str]:
    config, source_file, topics = load_catalog(root)
    outputs = expected_outputs(root)
    errors = (check_generation(root, outputs) + check_report_structure(outputs)
              + check_function_traceability(outputs))
    for source in source_file["sources"].values():
        parsed = urlsplit(source["url"])
        if parsed.scheme != "https" or not parsed.netloc:
            errors.append(f"参考资料地址无效：{source['title']}")
    for path in sorted(root.rglob("*.md")):
        if not IGNORED_PARTS.intersection(path.relative_to(root).parts):
            errors.extend(check_markdown(path, root))
    if len(topics) != config["expected_count"]:
        errors.append("实际选题数量与目录约定不同。")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.parse_args()
    try:
        errors = check_repository()
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"仓库检查失败：{error}")
        return 1
    if errors:
        for error in errors:
            print(f"检查未通过：{error}")
        return 1
    print("检查通过：100题、100份报告、100份完整功能清单、功能编号及内部链接均符合约定。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
