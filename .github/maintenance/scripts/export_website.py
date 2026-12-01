"""从选题唯一内容源导出前端摘要、完整功能与站内阅读原文。"""

from __future__ import annotations

import argparse
import json
import hashlib
import sys
from pathlib import Path

MAINTENANCE_ROOT = Path(__file__).resolve().parents[1]
ROOT = MAINTENANCE_ROOT.parents[1]
if str(MAINTENANCE_ROOT) not in sys.path:
    sys.path.insert(0, str(MAINTENANCE_ROOT))

from scripts.build_catalog import CORE_WEEKS, LEVELS, Topic, category_for, function_path, load_catalog, report_path, stack_for
from scripts.content_options import frontend_for, functional_modules_for
from scripts.homepage import build_index_groups, topics_for_homepage_group
from scripts.implementation_guides import enrich_modules


def website_outputs() -> dict[Path, str]:
    config, _, topics = load_catalog(ROOT)
    groups = build_index_groups(topics, config, LEVELS)
    kinds = [{"key": group["key"], "label": group["label"], "description": group["description"],
              "count": len(topics_for_homepage_group(topics, group))} for group in config["homepage_groups"]]
    by_type = {topic.id: group["key"] for group in config["homepage_groups"]
               for topic in topics_for_homepage_group(topics, group)}
    summaries, details = [], {}
    for topic in topics:
        modules = functional_modules_for(topic, config)
        summaries.append(topic_summary(topic, config, groups, by_type[topic.id], modules))
        details[str(topic.id)] = enrich_modules(topic, config, modules)
    catalog = {"repository": config["repository_url"], "updatedAt": config["updated_at"],
               "types": kinds, "topics": summaries,
               "moduleCount": sum(len(modules) for modules in details.values()),
               "featureCount": sum(len(module["features"]) for modules in details.values() for module in modules)}
    directory = Path("website/src/data")
    outputs = {directory / "catalog.json": json.dumps(catalog, ensure_ascii=False, indent=2) + "\n"}
    for identifier, modules in details.items():
        path = directory / "modules" / f"{int(identifier):03d}.json"
        outputs[path] = json.dumps(modules, ensure_ascii=False, separators=(",", ":")) + "\n"
    outputs.update(document_outputs(topics, config))
    return outputs


def document_outputs(topics: list[Topic], config: dict) -> dict[Path, str]:
    """保留原文，单独导出全文与路径索引，避免首屏下载全部资料。"""
    identifiers = {"README.md": "library", "LICENSE.md": "license",
                   ".github/resources/docs/选题指南.md": "guide",
                   ".github/resources/资料目录.md": "resources"}
    project_documents = {}
    for topic in topics:
        for kind, path in [("report", report_path(topic, config)), ("functions", function_path(topic, config))]:
            identifiers[path.as_posix()] = f"{kind}-{topic.id:03d}"
            project_documents[path.as_posix()] = {"project": topic.id, "kind": kind}
    paths = [ROOT / "README.md", ROOT / "LICENSE.md"]
    for directory in ["开题报告", "功能清单", ".github/resources", "website/docs"]:
        paths.extend(sorted((ROOT / directory).rglob("*.md")))
    paths.append(ROOT / "website/README.md")
    legacy = json.loads((MAINTENANCE_ROOT / "catalog/legacy_documents.json").read_text(encoding="utf-8"))["documents"]
    aliases = {entry["legacy_path"]: entry["canonical_path"] for entry in legacy}
    outputs, documents = {}, []
    for path in paths:
        relative = path.relative_to(ROOT).as_posix()
        identifier = identifiers.get(relative, "doc-" + hashlib.sha256(relative.encode()).hexdigest()[:12])
        content = path.read_text(encoding="utf-8")
        title = next((line[2:].strip() for line in content.splitlines() if line.startswith("# ")), path.stem)
        metadata = {"id": identifier, "title": title, "path": relative,
                    "aliases": [old for old, new in aliases.items() if new == relative],
                    **project_documents.get(relative, {})}
        documents.append(metadata)
        outputs[Path(f"website/src/data/documents/{identifier}.json")] = json.dumps(
            {**metadata, "markdown": content, "legacy": {old: (ROOT / old).read_text(encoding="utf-8")
             for old in metadata["aliases"]}}, ensure_ascii=False, separators=(",", ":")) + "\n"
    outputs[Path("website/src/data/documents.json")] = json.dumps(
        {"version": config["version"], "documents": documents}, ensure_ascii=False, indent=2) + "\n"
    return outputs


def topic_summary(topic: Topic, config: dict, groups: list[dict], kind: str, modules: list[dict]) -> dict:
    backend = next(group["label"] for group in groups
                   if group["dimension"] == "后端 / 核心技术" and topic in group["topics"])
    frontend = next(group["label"] for group in groups
                    if group["dimension"] == "前端 / 界面" and topic in group["topics"])
    return {"id": topic.id, "title": topic.title, "type": kind, "level": topic.level,
            "difficulty": LEVELS[topic.level], "weeks": CORE_WEEKS[topic.level].replace("—", "-"),
            "backend": backend, "frontend": frontend, "backendLabel": stack_for(topic, config)["label"],
            "frontendLabel": frontend_for(topic, config)["label"], "problem": topic.problem,
            "roles": topic.roles, "focus": topic.focus, "approach": topic.approach,
            "scope": topic.scope, "evaluation": topic.evaluation, "category": category_for(topic, config)["name"],
            "modules": [module["name"] for module in modules], "moduleCount": len(modules),
            "featureCount": sum(len(module["features"]) for module in modules),
            "recommended": topic.id in config["recommended"],
            "reportUrl": f"?document=report-{topic.id:03d}",
            "functionsUrl": f"?document=functions-{topic.id:03d}"}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只检查导出内容是否与素材一致")
    arguments = parser.parse_args()
    try:
        for path, content in website_outputs().items():
            target = ROOT / path
            if arguments.check:
                if not target.exists() or target.read_text(encoding="utf-8") != content:
                    raise ValueError(f"前端资料不同步，请重新导出：{path.as_posix()}")
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content, encoding="utf-8", newline="\n")
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"前端资料处理失败：{error}")
        return 1
    print("前端资料检查通过。" if arguments.check else "已导出100题介绍、完整功能模块与站内阅读原文。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
