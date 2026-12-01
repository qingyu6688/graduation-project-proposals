"""将检查通过的仓库内容打包，排除缓存、凭据与Git记录。"""

from __future__ import annotations

import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

MAINTENANCE_ROOT = Path(__file__).resolve().parents[1]
ROOT = MAINTENANCE_ROOT.parents[1]
if str(MAINTENANCE_ROOT) not in sys.path:
    sys.path.insert(0, str(MAINTENANCE_ROOT))

from scripts.build_catalog import load_catalog
from scripts.check_repository import check_repository

ALLOWED_DIRECTORIES = {"开题报告", "功能清单", "docs", "templates", ".github", "website"}
ALLOWED_ROOT_FILES = {"README.md", "LICENSE.md", ".gitignore", ".gitattributes"}
ALLOWED_SUFFIXES = {".md", ".json", ".py", ".yml"}
WEBSITE_SUFFIXES = {".md", ".json", ".ts", ".tsx", ".css", ".html", ".js", ".txt"}
IGNORED_PARTS = {"__pycache__", "node_modules", "dist", ".git", "coverage", ".playwright-mcp"}


def package_files(root: Path) -> list[Path]:
    files = []
    for path in sorted(root.rglob("*")):
        relative = path.relative_to(root)
        if not path.is_file() or not path.resolve().is_relative_to(root.resolve()):
            continue
        if IGNORED_PARTS.intersection(relative.parts) or path.name.startswith(".env"):
            continue
        in_directory = relative.parts[0] in ALLOWED_DIRECTORIES
        if relative.as_posix() in ALLOWED_ROOT_FILES:
            files.append(path)
        elif in_directory and path.suffix in ALLOWED_SUFFIXES:
            files.append(path)
        elif relative.parts[0] == "website" and path.suffix in WEBSITE_SUFFIXES:
            files.append(path)
    return files


def main() -> int:
    try:
        errors = check_repository(ROOT)
        if errors:
            print("打包中止：请先运行仓库检查并修复以下问题。")
            print("\n".join(errors))
            return 1
        config, _, _ = load_catalog(ROOT)
        output_dir = ROOT / "dist"
        output_dir.mkdir(exist_ok=True)
        output = output_dir / f"软件工程毕设选题与开题报告合集-v{config['version']}.zip"
        files = package_files(ROOT)
        with ZipFile(output, "w", ZIP_DEFLATED) as archive:
            for path in files:
                archive.write(path, path.relative_to(ROOT).as_posix())
        print(f"已打包{len(files)}个文件：{output.relative_to(ROOT).as_posix()}")
    except (OSError, ValueError, TypeError, KeyError) as error:
        print(f"打包失败：{error}")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
