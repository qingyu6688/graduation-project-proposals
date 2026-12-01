"""验证目录约束与链接检查的正反向行为。"""

from __future__ import annotations

import copy
import re
import subprocess
import sys
import tempfile
import unittest
from dataclasses import replace
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit

MAINTENANCE_ROOT = Path(__file__).resolve().parents[1]
if str(MAINTENANCE_ROOT) not in sys.path:
    sys.path.insert(0, str(MAINTENANCE_ROOT))

from scripts.build_catalog import (
    LEVELS, ROOT, expected_outputs, function_path, load_catalog, parse_tables,
    render_interface, report_path, topic_table, validate_catalog,
)
from scripts.homepage import (
    COMBINATION_INDEX_PATH, SEARCH_INDEX_PATH, build_combination_groups, build_index_groups,
    build_typed_combination_groups,
    render_combination_navigation, render_quick_index,
    topics_for_homepage_group,
)
from scripts.content_options import frontend_for, functional_modules_for, stack_key_for, support_modules
from scripts.check_repository import (
    check_function_traceability, check_generation, check_target, heading_anchors, visible_markdown,
)
from scripts.package_repository import package_files
from scripts.document_routes import RESOURCE_INDEX_PATH, load_document_routes, validate_document_route


class CatalogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.config, cls.sources, cls.topics = load_catalog(ROOT)

    def assert_invalid(self, topics: list, text: str) -> None:
        with self.assertRaisesRegex(ValueError, text):
            validate_catalog(self.config, self.sources, topics)

    def assert_index_row_links(self, topic, row: str) -> None:
        directory = ROOT / Path(COMBINATION_INDEX_PATH).parent
        links = re.findall(r"\]\(([^)]+)\)", row)
        targets = {(directory / unquote(urlsplit(link).path)).resolve() for link in links}
        self.assertEqual(targets, {(ROOT / report_path(topic, self.config)).resolve(),
                                  (ROOT / function_path(topic, self.config)).resolve()})

    def test_has_exactly_one_report_per_topic(self) -> None:
        outputs = expected_outputs(ROOT)
        reports = [path for path in outputs if path.parts[0] == "开题报告"
                   and path.name != "目录.md"]
        self.assertEqual(len(reports), 100)
        self.assertEqual(len(outputs), 239)
        self.assertEqual(len([path for path in outputs if path.parts[0] == "功能清单"]), 100)

    def test_missing_id_is_rejected(self) -> None:
        self.assert_invalid(self.topics[:-1], "连续")

    def test_legacy_documents_preserve_all_published_anchors(self) -> None:
        routes = load_document_routes(ROOT)
        outputs = expected_outputs(ROOT)
        self.assertEqual(len(routes), 22)
        self.assertEqual(sum(len(route["headings"]) for route in routes), 276)
        for route in routes:
            with self.subTest(path=route["legacy_path"]):
                legacy = outputs[Path(route["legacy_path"])]
                canonical_path = Path(route["canonical_path"])
                canonical = outputs.get(canonical_path)
                if canonical is None:
                    canonical = (ROOT / canonical_path).read_text("utf-8")
                expected = {heading["anchor"] for heading in route["headings"]}
                self.assertTrue(expected.issubset(heading_anchors(legacy)))
                self.assertTrue(expected.issubset(heading_anchors(canonical)))
                self.assertIn("打开完整资料", legacy)

    def test_resource_index_includes_all_documents_and_template(self) -> None:
        routes = load_document_routes(ROOT)
        portal = expected_outputs(ROOT)[RESOURCE_INDEX_PATH]
        for route in routes:
            relative = Path(route["canonical_path"]).relative_to(RESOURCE_INDEX_PATH.parent).as_posix()
            self.assertIn(f"[打开资料]({relative})", portal)
        self.assertEqual(portal.count("[打开资料]"), len(routes))

    def test_document_routes_reject_repository_escape(self) -> None:
        route = copy.deepcopy(load_document_routes(ROOT)[0])
        route["canonical_path"] = "../../outside.md"
        with self.assertRaisesRegex(ValueError, "仓库内"):
            validate_document_route(route)

    def test_encoded_legacy_links_resolve_to_existing_sections(self) -> None:
        for route in load_document_routes(ROOT):
            for heading in (route["headings"][0], route["headings"][-1]):
                target = quote(route["legacy_path"] + "#" + heading["anchor"], safe="/#")
                self.assertIsNone(check_target(ROOT / "README.md", target, ROOT))

    def test_maintenance_entry_points_work_outside_repository(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            commands = [("build_catalog.py", ["--help"]), ("check_repository.py", [])]
            for script, arguments in commands:
                with self.subTest(script=script):
                    path = ROOT / ".github/maintenance/scripts" / script
                    result = subprocess.run([sys.executable, "-X", "utf8", str(path), *arguments],
                                            cwd=directory, capture_output=True, encoding="utf-8", timeout=30)
                    self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_duplicate_title_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[1] = replace(changed[1], title=changed[0].title)
        self.assert_invalid(changed, "重复")

    def test_empty_problem_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], problem=" ")
        self.assert_invalid(changed, "文字字段")

    def test_duplicate_implementation_path_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[1] = replace(changed[1], approach=changed[0].approach)
        self.assert_invalid(changed, "具体实现路径")

    def test_unknown_reference_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], refs=["missing-reference"])
        self.assert_invalid(changed, "参考资料")

    def test_unknown_stack_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], stack="unknown")
        self.assert_invalid(changed, "技术路线")

    def test_invalid_filename_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], title="非法/路径")
        self.assert_invalid(changed, "文件名")

    def test_each_topic_has_three_different_tables(self) -> None:
        for topic in self.topics:
            with self.subTest(topic=topic.id):
                names = [name for name, _ in parse_tables(topic)]
                self.assertEqual(len(set(names)), 3)

    def test_rendering_is_deterministic(self) -> None:
        self.assertEqual(expected_outputs(ROOT), expected_outputs(ROOT))

    def test_unknown_alternative_stack_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], stack_options=[changed[0].stack, "unknown"])
        self.assert_invalid(changed, "技术候选")

    def test_recommended_stack_must_be_first(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], stack_options=["django", "java"])
        self.assert_invalid(changed, "第一技术候选")

    def test_each_topic_has_applicable_technology_choices(self) -> None:
        for topic in self.topics:
            with self.subTest(topic=topic.id):
                if topic.framework == "ruoyi_plus":
                    self.assertEqual(topic.stack_options, ["ruoyi_plus"])
                    self.assertEqual(topic.frontend_options, ["ruoyi_vue", "ruoyi_react"])
                    continue
                self.assertGreaterEqual(len(topic.stack_options), 2)
                languages = set(topic.stack_options)
                self.assertTrue(languages.intersection({"python", "django", "python_desktop", "iot"}))

    def test_project_names_match_actual_kind(self) -> None:
        self.assertEqual(len({topic.title for topic in self.topics}), 100)
        for topic in self.topics:
            with self.subTest(topic=topic.id):
                self.assertTrue(topic.title.endswith(self.config["project_kinds"][topic.project_kind]["suffix"]))
                self.assertEqual(topic.title.endswith("管理系统"), topic.project_kind == "management")

    def test_nonconforming_project_name_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], title="校园报修工具")
        self.assert_invalid(changed, "管理系统")

    def test_tool_cannot_be_forced_into_management_system_name(self) -> None:
        changed = list(self.topics)
        changed[80] = replace(changed[80], title="本地文件管理系统")
        self.assert_invalid(changed, "不一致")

    def test_unknown_project_kind_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[80] = replace(changed[80], project_kind="unknown")
        self.assert_invalid(changed, "未知选题形态")

    def test_general_management_projects_use_ruoyi_plus(self) -> None:
        actual = {topic.id for topic in self.topics if topic.framework == "ruoyi_plus"}
        self.assertEqual(actual, set(self.config["ruoyi_general_ids"]))
        self.assertEqual(len(actual), 36)

    def test_general_management_cannot_switch_to_plain_backend(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], stack="java", stack_options=["java"])
        self.assert_invalid(changed, "管理底座")

    def test_ruoyi_requires_paired_frontend(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], frontend="react_antd", frontend_options=["react_antd"])
        self.assert_invalid(changed, "配套前端")

    def test_ruoyi_react_keeps_upstream_build_tool(self) -> None:
        changed = copy.deepcopy(self.config)
        changed["frontends"]["ruoyi_react"]["build_tool"] = "Vite"
        with self.assertRaisesRegex(ValueError, "Umi Max"):
            validate_catalog(changed, self.sources, self.topics)

    def test_domain_work_is_not_claimed_as_builtin_framework(self) -> None:
        modules = functional_modules_for(self.topics[0], self.config)
        business = [item for item in modules if item["kind"] != "公共支撑"]
        self.assertTrue(all(item["implementation"] == "业务二次开发" for item in business))
        self.assertEqual(modules[0]["implementation"], "框架复用＋业务配置")

    def test_specialist_projects_keep_their_technology(self) -> None:
        self.assertEqual(self.topics[40].stack, "python")
        self.assertEqual(self.topics[80].stack, "rust")
        self.assertFalse(self.topics[40].framework)
        self.assertFalse(self.topics[80].framework)

    def test_react_cannot_use_element_plus(self) -> None:
        changed = copy.deepcopy(self.config)
        changed["frontends"]["react_antd"]["library"] = "element_plus"
        with self.assertRaisesRegex(ValueError, "组件库"):
            validate_catalog(changed, self.sources, self.topics)

    def test_vue_cannot_use_react_ant_design(self) -> None:
        changed = copy.deepcopy(self.config)
        changed["frontends"]["vue_element"]["library"] = "ant_design"
        with self.assertRaisesRegex(ValueError, "组件库"):
            validate_catalog(changed, self.sources, self.topics)

    def test_web_frontends_use_typescript(self) -> None:
        changed = copy.deepcopy(self.config)
        changed["frontends"]["react_antd"]["language"] = "JavaScript"
        with self.assertRaisesRegex(ValueError, "TypeScript"):
            validate_catalog(changed, self.sources, self.topics)

    def test_native_python_cannot_select_web_ui(self) -> None:
        changed = list(self.topics)
        changed[54] = replace(changed[54], frontend="vue_element", frontend_options=["vue_element"])
        self.assert_invalid(changed, "运行形态")

    def test_unknown_frontend_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], frontend="unknown", frontend_options=["unknown"])
        self.assert_invalid(changed, "未知前端")

    def test_each_topic_has_complete_functional_scope(self) -> None:
        for topic in self.topics:
            with self.subTest(topic=topic.id):
                modules = functional_modules_for(topic, self.config)
                self.assertGreaterEqual(len(modules), 10)
                self.assertGreaterEqual(sum(len(item["features"]) for item in modules), 30)
                self.assertEqual(len({item["name"] for item in modules}), len(modules))
                self.assertTrue(any(item["priority"] == "可选扩展" for item in modules))
                for item in modules:
                    self.assertTrue(item["pages"])
                    for key in ("roles", "inputs", "outputs", "acceptance"):
                        self.assertTrue(item[key].strip())

    def test_missing_function_points_are_rejected(self) -> None:
        changed = list(self.topics)
        modules = copy.deepcopy(changed[0].functional_modules)
        modules[0]["features"] = ["仅有一个功能点"]
        changed[0] = replace(changed[0], functional_modules=modules)
        self.assert_invalid(changed, "三个不同功能点")

    def test_wrong_module_name_is_rejected(self) -> None:
        changed = list(self.topics)
        modules = copy.deepcopy(changed[0].functional_modules)
        modules[0]["name"] = "与研究内容无关的模块"
        changed[0] = replace(changed[0], functional_modules=modules)
        self.assert_invalid(changed, "一一对应")

    def test_missing_module_inputs_are_rejected(self) -> None:
        changed = list(self.topics)
        modules = copy.deepcopy(changed[0].functional_modules)
        modules[0]["inputs"] = ""
        changed[0] = replace(changed[0], functional_modules=modules)
        self.assert_invalid(changed, "缺少inputs")

    def test_python_desktop_uses_native_calling_convention(self) -> None:
        interface = render_interface(self.topics[54], self.config["stacks"]["python_desktop"])
        self.assertIn("PySide6", interface)
        self.assertNotIn("Tauri", interface)
        self.assertNotIn("/api/v1/", interface)

    def test_original_five_module_identifiers_are_preserved(self) -> None:
        for topic in self.topics:
            first, last = support_modules(topic, self.config)
            expected = [first["name"], *topic.modules, last["name"]]
            actual = [item["name"] for item in functional_modules_for(topic, self.config)[:5]]
            self.assertEqual(actual, expected)

    def test_missing_additional_business_scope_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], additional_modules=[])
        self.assert_invalid(changed, "补充业务")

    def test_additional_module_requires_scope_level(self) -> None:
        changed = list(self.topics)
        modules = copy.deepcopy(changed[0].additional_modules)
        modules[0]["priority"] = "随意"
        changed[0] = replace(changed[0], additional_modules=modules)
        self.assert_invalid(changed, "范围等级")

    def test_unknown_support_capability_is_rejected(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], capabilities=["unknown"])
        self.assert_invalid(changed, "未知支撑能力")

    def test_duplicate_full_scope_module_is_rejected(self) -> None:
        changed = list(self.topics)
        modules = copy.deepcopy(changed[0].additional_modules)
        modules[0]["name"] = changed[0].modules[0]
        changed[0] = replace(changed[0], additional_modules=modules)
        self.assert_invalid(changed, "重复功能模块")

    def test_file_support_only_appears_when_applicable(self) -> None:
        names = {item["name"] for item in functional_modules_for(self.topics[0], self.config)}
        other = {item["name"] for item in functional_modules_for(self.topics[60], self.config)}
        self.assertIn("附件与证据文件管理", names)
        self.assertNotIn("附件与证据文件管理", other)

    def test_full_sheets_match_reports_and_have_unique_feature_ids(self) -> None:
        outputs = expected_outputs(ROOT)
        self.assertEqual(check_function_traceability(outputs), [])
        for topic in self.topics:
            sheet = outputs[function_path(topic, self.config)]
            report = outputs[report_path(topic, self.config)]
            identifiers = re.findall(r"^- \[ \] (\d{3}-M\d{2}-F\d{2})：", sheet, re.MULTILINE)
            expected = sum(len(item["features"]) for item in functional_modules_for(topic, self.config))
            self.assertEqual(len(identifiers), expected)
            self.assertTrue(all(value in report for value in identifiers))

    def test_missing_feature_id_is_detected(self) -> None:
        outputs = expected_outputs(ROOT)
        path = function_path(self.topics[0], self.config)
        outputs[path] = outputs[path].replace("001-M01-F01", "丢失编号", 1)
        self.assertTrue(check_function_traceability(outputs))

    def test_homepage_has_one_row_and_two_direct_links_per_topic(self) -> None:
        readme = expected_outputs(ROOT)[Path("README.md")]
        catalog, extras = readme.split("## 更多浏览方式", 1)
        rows = re.findall(r"^\| (\d{3}) \| (.+)$", catalog, re.MULTILINE)
        self.assertEqual(len(rows), 100)
        self.assertEqual({int(identifier) for identifier, _ in rows}, set(range(1, 101)))
        recommended = re.findall(r"^\| (\d{3}) \| (.+)$", extras, re.MULTILINE)
        self.assertEqual([int(identifier) for identifier, _ in recommended], self.config["recommended"])
        headers = re.findall(r"^\| 编号 \|.*$", readme, re.MULTILINE)
        self.assertEqual(headers, ["| 编号 | 选题名称 | 开题报告 | 完整功能清单 |"] * 10)
        by_id = {topic.id: topic for topic in self.topics}
        for identifier, row in rows + recommended:
            with self.subTest(topic=identifier):
                topic = by_id[int(identifier)]
                cells = [cell.strip() for cell in row.strip("|").split("|")]
                self.assertEqual(cells, [topic.title,
                                        f"[开题报告]({report_path(topic, self.config).as_posix()})",
                                        f"[完整功能清单]({function_path(topic, self.config).as_posix()})"])

    def test_homepage_separates_analysis_application_and_simulation(self) -> None:
        groups = {group["key"]: {topic.id for topic in topics_for_homepage_group(self.topics, group)}
                  for group in self.config["homepage_groups"]}
        self.assertIn(34, groups["analysis"])
        self.assertIn(41, groups["application"])
        self.assertIn(97, groups["simulation"])
        self.assertNotIn(41, groups["analysis"])
        self.assertEqual(len(groups["management"]), 36)

    def test_index_comparison_metadata_matches_reports(self) -> None:
        outputs = expected_outputs(ROOT)
        by_id = {topic.id: topic for topic in self.topics}
        for path, expected_count in ((SEARCH_INDEX_PATH, 300), (COMBINATION_INDEX_PATH, 200)):
            rows = re.findall(r"^\| (\d{3}) \| (.+)$", outputs[Path(path)], re.MULTILINE)
            self.assertEqual(len(rows), expected_count)
            self.assertEqual({int(identifier) for identifier, _ in rows}, set(range(1, 101)))
            for identifier, row in rows:
                with self.subTest(index=path, topic=identifier):
                    topic = by_id[int(identifier)]
                    cells = [cell.strip() for cell in row.strip("|").split("|")]
                    self.assertEqual(len(cells), 7)
                    self.assertEqual(cells[0], topic.title)
                    self.assertTrue(all(cells))
                    report = outputs[report_path(topic, self.config)]
                    self.assertIn(f"| 推荐前端或界面 | {cells[1]} |", report)
                    self.assertIn(f"| 推荐后端或桌面实现 | {cells[2]} |", report)
                    self.assertIn(f"| 预计难度 | {cells[3]} |", report)
                    self.assertIn(f"| 核心实现估算 | {cells[4]}，另留", report)
                    self.assert_index_row_links(topic, row)

    def test_comparison_table_uses_selected_ruoyi_react_frontend(self) -> None:
        topic = replace(self.topics[0], frontend="ruoyi_react")
        table = topic_table([topic], self.config)
        self.assertIn("React + TypeScript + Ant Design + Umi Max", table)
        self.assertNotIn("Element Plus", table)
        self.assertIn("若依 Plus / RuoYi-Vue-Plus", table)
        self.assertIn("| 基础 | 6—8周 |", table)

    def test_quick_index_classifies_recommended_technologies(self) -> None:
        groups = {group["key"]: group for group in build_index_groups(self.topics, self.config, LEVELS)}
        expected = {"java": 40, "python": 39, "nodejs": 4, "go": 8, "rust": 9,
                    "vue": 61, "react": 35, "pyside6": 4}
        for key, count in expected.items():
            self.assertEqual(len(groups[key]["topics"]), count)
        self.assertIn(self.topics[0], groups["java"]["topics"])
        self.assertNotIn(self.topics[0], groups["python"]["topics"])
        for topic in groups["pyside6"]["topics"]:
            self.assertIn(topic, groups["python"]["topics"])

    def test_quick_index_follows_recommended_frontend_changes(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], frontend="ruoyi_react")
        groups = {group["key"]: group for group in build_index_groups(changed, self.config, LEVELS)}
        self.assertIn(changed[0], groups["react"]["topics"])
        self.assertNotIn(changed[0], groups["vue"]["topics"])
        self.assertEqual(len(groups["react"]["topics"]), 36)
        self.assertEqual(len(groups["vue"]["topics"]), 60)
        self.assertEqual(len(groups["java"]["topics"]), 40)

    def test_quick_index_technology_dimensions_cover_all_topics(self) -> None:
        groups = build_index_groups(self.topics, self.config, LEVELS)
        for dimension in ("后端 / 核心技术", "前端 / 界面"):
            identifiers = [topic.id for group in groups if group["dimension"] == dimension
                           for topic in group["topics"]]
            self.assertEqual(len(identifiers), 100)
            self.assertEqual(set(identifiers), set(range(1, 101)))

    def test_quick_index_difficulties_partition_all_topics(self) -> None:
        groups = [group for group in build_index_groups(self.topics, self.config, LEVELS)
                  if group["dimension"] == "难度"]
        self.assertEqual([(group["label"], len(group["topics"])) for group in groups],
                         [("基础", 18), ("进阶", 68), ("挑战", 14)])
        identifiers = [topic.id for group in groups for topic in group["topics"]]
        self.assertEqual(len(identifiers), 100)
        self.assertEqual(set(identifiers), set(range(1, 101)))
        for group in groups:
            self.assertTrue(all(LEVELS[topic.level] == group["label"] for topic in group["topics"]))

    def test_quick_index_document_and_navigation_match_groups(self) -> None:
        groups = build_index_groups(self.topics, self.config, LEVELS)
        outputs = expected_outputs(ROOT)
        document = outputs[Path(SEARCH_INDEX_PATH)]
        navigation = render_quick_index(groups)
        anchors = heading_anchors(document)
        for group in groups:
            with self.subTest(group=group["key"]):
                target = f"{SEARCH_INDEX_PATH}#{group['key']}"
                self.assertIn(f"[{group['label']}（{len(group['topics'])}）]({target})", navigation)
                self.assertIn(group["key"], anchors)
                section = document.split(f"## {group['label']}\n", 1)[1].split("\n## ", 1)[0]
                rows = re.findall(r"^\| (\d{3}) \| (.+)$", section, re.MULTILINE)
                self.assertEqual([int(identifier) for identifier, _ in rows],
                                 [topic.id for topic in group["topics"]])
                for topic, (_, row) in zip(group["topics"], rows):
                    self.assert_index_row_links(topic, row)

    def test_combination_index_matches_all_three_conditions(self) -> None:
        groups = {group["key"]: group for group in build_combination_groups(
            build_index_groups(self.topics, self.config, LEVELS))}
        self.assertEqual(len(groups["javavue基础"]["topics"]), 13)
        self.assertEqual(len(groups["pythonreact进阶"]["topics"]), 17)
        expected = [topic.id for topic in self.topics
                    if stack_key_for(topic, self.config) in {"python", "django", "python_desktop", "iot"}
                    and frontend_for(topic, self.config)["framework"] == "react" and topic.level == 3]
        self.assertEqual([topic.id for topic in groups["pythonreact进阶"]["topics"]], expected)
        self.assertIn(self.topics[0], groups["javavue基础"]["topics"])

    def test_combination_index_partitions_all_topics(self) -> None:
        groups = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        identifiers = [topic.id for group in groups for topic in group["topics"]]
        self.assertEqual(len(groups), 18)
        self.assertEqual(len({group["key"] for group in groups}), 18)
        self.assertEqual(len(identifiers), 100)
        self.assertEqual(set(identifiers), set(range(1, 101)))
        self.assertTrue(all(group["topics"] for group in groups))

    def test_combination_navigation_marks_empty_matches_without_links(self) -> None:
        groups = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        navigation = render_combination_navigation(groups, LEVELS)
        self.assertEqual(len(re.findall(r"\[\d+题\]\(", navigation)), 18)
        self.assertEqual(navigation.count("| 0题"), 9)
        self.assertNotIn("[0题]", navigation)
        self.assertNotIn("#javareact基础", navigation)

    def test_combination_index_updates_when_recommendation_and_level_change(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], frontend="ruoyi_react", level=3)
        groups = {group["key"]: group for group in build_combination_groups(
            build_index_groups(changed, self.config, LEVELS))}
        self.assertEqual(len(groups["javavue基础"]["topics"]), 12)
        self.assertEqual(groups["javareact进阶"]["topics"], [changed[0]])
        self.assertEqual(len(groups), 19)
        self.assertEqual(sum(len(group["topics"]) for group in groups.values()), 100)
        self.assertEqual(len(groups["pythonreact进阶"]["topics"]), 17)

    def test_combination_document_and_homepage_links_match_groups(self) -> None:
        groups = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        outputs = expected_outputs(ROOT)
        document = outputs[Path(COMBINATION_INDEX_PATH)]
        self.assertIn(render_combination_navigation(groups, LEVELS), outputs[Path("README.md")])
        anchors = heading_anchors(document)
        for group in groups:
            with self.subTest(group=group["key"]):
                self.assertIn(group["key"], anchors)
                target = f"{COMBINATION_INDEX_PATH}#{group['key']}"
                self.assertIn(f"[{len(group['topics'])}题]({target})", outputs[Path("README.md")])
                section = document.split(f"## {group['label']}\n", 1)[1].split("\n## ", 1)[0]
                rows = re.findall(r"^\| (\d{3}) \| (.+)$", section, re.MULTILINE)
                self.assertEqual([int(identifier) for identifier, _ in rows],
                                 [topic.id for topic in group["topics"]])
                for topic, (_, row) in zip(group["topics"], rows):
                    self.assert_index_row_links(topic, row)

    def test_typed_combination_matches_all_four_conditions(self) -> None:
        combinations = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        groups = {group["key"]: group for group in build_typed_combination_groups(
            self.topics, self.config, combinations)}
        self.assertEqual(len(groups["管理系统javavue基础"]["topics"]), 13)
        self.assertEqual(len(groups["分析系统pythonreact进阶"]["topics"]), 5)
        analysis = next(kind for kind in self.config["homepage_groups"] if kind["key"] == "analysis")
        expected = [topic.id for topic in self.topics if topic.id in analysis["topic_ids"]
                    and stack_key_for(topic, self.config) in {"python", "django", "python_desktop", "iot"}
                    and frontend_for(topic, self.config)["framework"] == "react" and topic.level == 3]
        self.assertEqual([topic.id for topic in groups["分析系统pythonreact进阶"]["topics"]], expected)

    def test_typed_combination_partitions_all_topics(self) -> None:
        combinations = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        groups = build_typed_combination_groups(self.topics, self.config, combinations)
        identifiers = [topic.id for group in groups for topic in group["topics"]]
        self.assertEqual(len(groups), 34)
        self.assertEqual(len({group["key"] for group in groups}), 34)
        self.assertEqual(len(identifiers), 100)
        self.assertEqual(set(identifiers), set(range(1, 101)))
        self.assertEqual({group["topic_type"] for group in groups},
                         {kind["label"] for kind in self.config["homepage_groups"]})
        self.assertTrue(all(group["topics"] for group in groups))

    def test_typed_combination_navigation_has_type_and_empty_counts(self) -> None:
        combinations = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        groups = build_typed_combination_groups(self.topics, self.config, combinations)
        navigation = render_combination_navigation(groups, LEVELS)
        self.assertIn("| 选题类型 | 后端 / 核心 | 前端 / 界面 | 基础 | 进阶 | 挑战 |", navigation)
        self.assertEqual(len(re.findall(r"\[\d+题\]\(", navigation)), 34)
        self.assertEqual(navigation.count("| 0题"), 35)
        self.assertNotIn("[0题]", navigation)
        self.assertEqual(len(re.findall(r"^\| [^\n]+$", navigation, re.MULTILINE)), 25)

    def test_typed_combination_uses_homepage_type_rules(self) -> None:
        changed = copy.deepcopy(self.config)
        analysis = next(kind for kind in changed["homepage_groups"] if kind["key"] == "analysis")
        application = next(kind for kind in changed["homepage_groups"] if kind["key"] == "application")
        analysis["topic_ids"].remove(34)
        application["topic_ids"].append(34)
        combinations = build_combination_groups(build_index_groups(self.topics, changed, LEVELS))
        groups = build_typed_combination_groups(self.topics, changed, combinations)
        matching = [group for group in groups if any(topic.id == 34 for topic in group["topics"])]
        self.assertEqual(len(matching), 1)
        self.assertEqual(matching[0]["topic_type"], "应用系统")
        self.assertEqual(sum(len(group["topics"]) for group in groups), 100)

    def test_typed_combination_updates_recommendation_and_level(self) -> None:
        changed = list(self.topics)
        changed[0] = replace(changed[0], frontend="ruoyi_react", level=3)
        combinations = build_combination_groups(build_index_groups(changed, self.config, LEVELS))
        groups = {group["key"]: group for group in build_typed_combination_groups(
            changed, self.config, combinations)}
        self.assertEqual(len(groups["管理系统javavue基础"]["topics"]), 12)
        self.assertEqual(groups["管理系统javareact进阶"]["topics"], [changed[0]])
        self.assertEqual(len(groups["分析系统pythonreact进阶"]["topics"]), 5)
        self.assertEqual(sum(len(group["topics"]) for group in groups.values()), 100)

    def test_typed_combination_document_and_homepage_links(self) -> None:
        combinations = build_combination_groups(build_index_groups(self.topics, self.config, LEVELS))
        groups = build_typed_combination_groups(self.topics, self.config, combinations)
        outputs = expected_outputs(ROOT)
        document = outputs[Path(COMBINATION_INDEX_PATH)]
        self.assertIn(render_combination_navigation(groups, LEVELS), outputs[Path("README.md")])
        anchors = heading_anchors(document)
        for group in groups:
            with self.subTest(group=group["key"]):
                self.assertIn(group["key"], anchors)
                target = f"{COMBINATION_INDEX_PATH}#{group['key']}"
                self.assertIn(f"[{len(group['topics'])}题]({target})", outputs[Path("README.md")])
                section = document.split(f"## {group['label']}\n", 1)[1].split("\n## ", 1)[0]
                rows = re.findall(r"^\| (\d{3}) \| (.+)$", section, re.MULTILINE)
                self.assertEqual([int(identifier) for identifier, _ in rows],
                                 [topic.id for topic in group["topics"]])
                for topic, (_, row) in zip(group["topics"], rows):
                    self.assert_index_row_links(topic, row)

    def test_direction_table_links_resolve_to_report_and_function_sheet(self) -> None:
        topic = self.topics[0]
        folder = report_path(topic, self.config).parent
        table = topic_table([topic], self.config, relative_to=folder)
        links = re.findall(r"\]\(([^)]+)\)", table)
        targets = {(ROOT / folder / link).resolve() for link in links}
        self.assertEqual(targets, {(ROOT / report_path(topic, self.config)).resolve(),
                                   (ROOT / function_path(topic, self.config)).resolve()})

    def test_homepage_rejects_missing_topic(self) -> None:
        changed = copy.deepcopy(self.config)
        analysis = next(group for group in changed["homepage_groups"] if group["key"] == "analysis")
        analysis["topic_ids"].remove(34)
        with self.assertRaisesRegex(ValueError, "遗漏"):
            validate_catalog(changed, self.sources, self.topics)

    def test_homepage_rejects_overlapping_groups(self) -> None:
        changed = copy.deepcopy(self.config)
        analysis = next(group for group in changed["homepage_groups"] if group["key"] == "analysis")
        analysis["topic_ids"].append(41)
        with self.assertRaisesRegex(ValueError, "重复归类"):
            validate_catalog(changed, self.sources, self.topics)

    def test_homepage_rejects_unknown_topic(self) -> None:
        changed = copy.deepcopy(self.config)
        analysis = next(group for group in changed["homepage_groups"] if group["key"] == "analysis")
        analysis["topic_ids"].append(101)
        with self.assertRaisesRegex(ValueError, "未知选题编号"):
            validate_catalog(changed, self.sources, self.topics)

    def test_homepage_rejects_ambiguous_selector(self) -> None:
        changed = copy.deepcopy(self.config)
        changed["homepage_groups"][0]["topic_ids"] = [1]
        with self.assertRaisesRegex(ValueError, "一种归类规则"):
            validate_catalog(changed, self.sources, self.topics)

    def test_homepage_rejects_duplicate_navigation_labels(self) -> None:
        changed = copy.deepcopy(self.config)
        changed["homepage_groups"][1]["label"] = changed["homepage_groups"][0]["label"]
        with self.assertRaisesRegex(ValueError, "类型名称存在重复"):
            validate_catalog(changed, self.sources, self.topics)


class LinkTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / "来源.md"
        self.source.write_text("# 来源\n", encoding="utf-8")
        self.target = self.root / "中文 文件.md"
        self.target.write_text("# 中文标题\n\n## 重复\n\n## 重复\n", encoding="utf-8")

    def test_encoded_chinese_path_and_anchor_are_valid(self) -> None:
        self.assertIsNone(check_target(self.source, "中文%20文件.md#中文标题", self.root))

    def test_missing_file_is_reported(self) -> None:
        self.assertIn("不存在", check_target(self.source, "缺失.md", self.root) or "")

    def test_missing_anchor_is_reported(self) -> None:
        self.assertIn("锚点", check_target(self.source, "中文%20文件.md#缺失", self.root) or "")

    def test_repository_escape_is_reported(self) -> None:
        self.assertIn("越出", check_target(self.source, "../outside.md", self.root) or "")

    def test_external_links_are_not_fetched(self) -> None:
        self.assertIsNone(check_target(self.source, "https://example.org/no-network", self.root))

    def test_duplicate_heading_suffix_is_valid(self) -> None:
        anchors = heading_anchors(self.target.read_text(encoding="utf-8"))
        self.assertIn("重复-1", anchors)

    def test_links_inside_code_are_ignored(self) -> None:
        content = "# 标题\n```md\n[伪链接](不存在.md)\n```\n`[伪链接](不存在.md)`\n[真链接](来源.md)\n"
        visible = visible_markdown(content)
        self.assertNotIn("不存在.md", visible)
        self.assertIn("[真链接](来源.md)", visible)

    def test_generation_drift_and_stale_report_are_reported(self) -> None:
        output = Path("README.md")
        (self.root / output).write_text("旧内容\n", encoding="utf-8")
        report_dir = self.root / "开题报告"
        report_dir.mkdir()
        (report_dir / "旧题.md").write_text("# 旧题\n", encoding="utf-8")
        errors = check_generation(self.root, {output: "新内容\n"})
        self.assertEqual(len(errors), 2)
        self.assertTrue(any("不同步" in error for error in errors))
        self.assertTrue(any("旧文件" in error for error in errors))

    def test_packaging_excludes_secrets_and_caches(self) -> None:
        for name in ("README.md", "docs/说明.md", "功能清单/001-功能.md", "docs/.env", "dist/历史.zip",
                     ".git/config", ".github/maintenance/scripts/__pycache__/module.pyc"):
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("测试内容", encoding="utf-8")
        included = {path.relative_to(self.root).as_posix() for path in package_files(self.root)}
        self.assertEqual(included, {"README.md", "docs/说明.md", "功能清单/001-功能.md"})

    def test_packaging_includes_maintenance_and_excludes_old_root_directories(self) -> None:
        expected = {".github/maintenance/scripts/helper.py", ".github/maintenance/tests/test_helper.py",
                    ".github/maintenance/catalog/config.json", ".github/workflows/check.yml",
                    "website/src/main.tsx", "website/src/styles/global.css", "website/package-lock.json",
                    "website/index.html", "website/eslint.config.js"}
        unwanted = {"scripts/old.py", "tests/test_old.py", "catalog/old.json",
                    ".github/maintenance/scripts/__pycache__/helper.pyc", ".github/maintenance/catalog/.env",
                    "website/node_modules/example/package.json", "website/dist/index.html",
                    "website/.env", "website/coverage/summary.json"}
        for name in expected | unwanted:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("测试内容", encoding="utf-8")
        included = {path.relative_to(self.root).as_posix() for path in package_files(self.root)}
        self.assertEqual(included, expected)


if __name__ == "__main__":
    unittest.main()
