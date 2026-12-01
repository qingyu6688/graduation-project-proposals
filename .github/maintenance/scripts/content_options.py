"""维护技术组合、具体功能与报告中的可选方案。"""

from __future__ import annotations

from typing import TYPE_CHECKING
from scripts.implementation_guides import module_design, render_design

if TYPE_CHECKING:
    from scripts.build_catalog import Topic


def stack_key_for(topic: Topic, config: dict) -> str:
    return topic.stack or config["categories"][(topic.id - 1) // 10]["stack"]


def stack_keys_for(topic: Topic, config: dict) -> list[str]:
    return topic.stack_options or [stack_key_for(topic, config)]


def frontend_keys_for(topic: Topic, config: dict) -> list[str]:
    mode = config["stacks"][stack_key_for(topic, config)]["mode"]
    return topic.frontend_options or config["default_frontends"][mode]


def frontend_for(topic: Topic, config: dict) -> dict:
    key = topic.frontend or frontend_keys_for(topic, config)[0]
    return config["frontends"][key]


def frontend_sources(frontend: dict, config: dict) -> list[str]:
    return frontend["sources"] + config["component_libraries"][frontend["library"]]["sources"]


def validate_frontend(key: str, mode: str, config: dict) -> None:
    if key not in config["frontends"]:
        raise ValueError(f"未知前端或界面方案：{key}")
    frontend = config["frontends"][key]
    library = config["component_libraries"].get(frontend["library"])
    if library is None or library["framework"] != frontend["framework"]:
        raise ValueError(f"组件库与前端框架不兼容：{key}")
    if mode not in frontend["modes"]:
        raise ValueError(f"前端界面与运行形态不兼容：{key}")
    if frontend["framework"] in ("vue", "react") and frontend["language"] != "TypeScript":
        raise ValueError(f"Vue和React方案应明确使用TypeScript：{key}")


def validate_options(topic: Topic, config: dict, sources: dict) -> None:
    keys = stack_keys_for(topic, config)
    minimum = 1 if topic.id in config["ruoyi_general_ids"] else 2
    if len(keys) < minimum or len(keys) != len(set(keys)):
        raise ValueError(f"选题{topic.id}需要至少{minimum}种不重复的技术候选。")
    if keys[0] != stack_key_for(topic, config):
        raise ValueError(f"选题{topic.id}的第一技术候选必须为推荐路线。")
    for key in keys:
        if key not in config["stacks"]:
            raise ValueError(f"选题{topic.id}引用了未知技术候选：{key}")
        if any(ref not in sources for ref in config["stacks"][key]["sources"]):
            raise ValueError(f"选题{topic.id}的技术候选缺少参考资料。")
    frontends = frontend_keys_for(topic, config)
    if not frontends or len(frontends) != len(set(frontends)):
        raise ValueError(f"选题{topic.id}的界面候选为空或重复。")
    if topic.frontend and topic.frontend not in frontends:
        raise ValueError(f"选题{topic.id}的推荐前端不在候选中。")
    mode = config["stacks"][keys[0]]["mode"]
    for key in frontends:
        validate_frontend(key, mode, config)
        if any(ref not in sources for ref in frontend_sources(config["frontends"][key], config)):
            raise ValueError(f"选题{topic.id}的前端候选缺少参考资料。")
    validate_framework_choice(topic, config)


def validate_framework_choice(topic: Topic, config: dict) -> None:
    expected = topic.id in config["ruoyi_general_ids"]
    if expected != (topic.project_kind == "management"):
        raise ValueError(f"选题{topic.id}的管理系统命名分类与业务范围不一致。")
    if expected != (topic.framework == "ruoyi_plus"):
        raise ValueError(f"选题{topic.id}的通用管理分类与若依Plus约定不一致。")
    if topic.framework not in ("", "ruoyi_plus"):
        raise ValueError(f"选题{topic.id}引用了未知管理框架。")
    if topic.auxiliary_stack and topic.auxiliary_stack not in config["stacks"]:
        raise ValueError(f"选题{topic.id}引用了未知辅助技术。")
    if not expected:
        return
    if stack_key_for(topic, config) != "ruoyi_plus" or stack_keys_for(topic, config) != ["ruoyi_plus"]:
        raise ValueError(f"选题{topic.id}的通用管理底座必须使用若依Plus。")
    allowed = set(config["stacks"]["ruoyi_plus"]["allowed_frontends"])
    if not set(frontend_keys_for(topic, config)).issubset(allowed):
        raise ValueError(f"选题{topic.id}必须使用若依Plus配套前端。")
    if config["frontends"]["ruoyi_react"]["build_tool"] != "Umi Max":
        raise ValueError("若依Plus配套React前端应保留Umi Max构建方式。")


def validate_functional_modules(topic: Topic) -> None:
    modules = topic.functional_modules
    if len(modules) != 3 or [item.get("name") for item in modules] != topic.modules:
        raise ValueError(f"选题{topic.id}需要与三个研究模块一一对应的功能明细。")
    validate_module_items(topic.id, modules)
    if not topic.additional_modules:
        raise ValueError(f"选题{topic.id}缺少补充业务功能模块。")
    validate_module_items(topic.id, topic.additional_modules, require_priority=True)
    if len(topic.capabilities) != len(set(topic.capabilities)):
        raise ValueError(f"选题{topic.id}的支撑能力配置重复。")
    if set(topic.capabilities) - {"files", "notifications"}:
        raise ValueError(f"选题{topic.id}引用了未知支撑能力。")


def validate_module_items(identifier: int, modules: list[dict], require_priority: bool = False) -> None:
    for item in modules:
        features = item.get("features", [])
        if len(features) < 3 or len(features) != len(set(features)):
            raise ValueError(f"选题{identifier}每个模块至少需要三个不同功能点。")
        if any(not isinstance(text, str) or not text.strip() for text in features):
            raise ValueError(f"选题{identifier}的功能点不能为空。")
        for key in ("name", "roles", "inputs", "outputs", "acceptance"):
            if not isinstance(item.get(key), str) or not item[key].strip():
                raise ValueError(f"选题{identifier}的功能模块缺少{key}。")
        if not item.get("pages") or not all(isinstance(page, str) and page.strip() for page in item["pages"]):
            raise ValueError(f"选题{identifier}的功能模块缺少页面。")
        if require_priority and item.get("priority") not in ("必做", "可选扩展"):
            raise ValueError(f"选题{identifier}的功能模块缺少合法的范围等级。")


def support_modules(topic: Topic, config: dict) -> tuple[dict, dict]:
    mode = config["stacks"][stack_key_for(topic, config)]["mode"]
    if mode in ("tauri", "qt"):
        first = {"name": "工作区与偏好配置", "roles": topic.roles,
                 "pages": ["工作区选择", "参数设置"],
                 "features": ["手动选择授权工作目录", "校验真实路径与读写权限", "保存处理参数和配置版本"],
                 "inputs": "用户选择的目录与参数", "outputs": "当前工作区和配置快照",
                 "acceptance": "越出授权目录的请求被拒绝，重新打开可恢复已保存配置。"}
        last = {"name": "任务历史与结果交付", "roles": topic.roles,
                "pages": ["任务进度", "运行历史与导出"],
                "features": ["显示进度并支持取消", "查看失败原因与受控重试", "导出结果清单和操作记录"],
                "inputs": "任务编号、筛选条件与目标路径", "outputs": "运行历史、结果文件与失败清单",
                "acceptance": "取消后标明任务状态，重试不覆盖来源文件，导出结果与所选任务一致。"}
    else:
        first = {"name": "账号与角色权限", "roles": topic.roles,
                 "pages": ["登录与个人信息", "角色权限配置"],
                 "features": ["登录退出与会话失效", "按职责分配角色", "校验对象归属和操作权限"],
                 "inputs": "登录凭据、角色配置与目标对象", "outputs": "会话状态、可执行操作与访问记录",
                 "acceptance": "未登录和越权请求在服务端被拒绝，退出后的旧会话不能继续使用。"}
        last = {"name": "业务查询与记录导出", "roles": topic.roles,
                "pages": ["业务筛选列表", "记录详情与导出"],
                "features": ["按业务字段筛选和分页", "查看关联记录与处理时间线", "按当前权限导出所选记录"],
                "inputs": "筛选字段、时间范围与导出申请", "outputs": "业务列表、关联明细与导出文件",
                "acceptance": "查询和导出采用同一权限范围，导出内容与筛选记录一致且不含凭据。"}
    return first, last


def expand_base_support(first: dict, last: dict, desktop: bool) -> tuple[dict, dict]:
    if desktop:
        first["features"] += ["查看最近工作区并重新校验授权", "恢复默认参数前预览受影响配置"]
        last["features"] += ["打开结果位置并核对产物完整性", "按任务版本比较前后运行结果"]
    else:
        first["features"] += ["按课题选择管理建号或受控注册并处理账号启停",
                              "修改本人资料和密码并校验旧凭据",
                              "通过受控核验重置密码并撤销旧凭据",
                              "查看并撤销本人其他会话",
                              "分别展示未登录禁用过期与权限不足状态"]
        last["features"] += ["组合筛选排序并重置查询条件", "预览可导出字段及数据范围"]
    return first, last


def management_role(topic: Topic) -> str:
    roles = topic.roles.split("、")
    for role in roles:
        if any(word in role for word in ("管理员", "负责人", "主管", "维护", "店长", "秘书")):
            return role
    return roles[-1]


def configured_support_modules(topic: Topic, config: dict) -> list[dict]:
    mode = config["stacks"][stack_key_for(topic, config)]["mode"]
    profile = "desktop" if mode in ("tauri", "qt") else "web"
    keys = list(config["support_module_profiles"][profile])
    if profile == "web":
        keys.extend(topic.capabilities)
    modules = []
    for key in keys:
        item = dict(config["support_module_templates"][key])
        item["roles"] = topic.roles if item.get("audience") == "全部" else management_role(topic)
        modules.append(item)
    return modules


def functional_modules_for(topic: Topic, config: dict) -> list[dict]:
    first, last = support_modules(topic, config)
    mode = config["stacks"][stack_key_for(topic, config)]["mode"]
    first, last = expand_base_support(first, last, mode in ("tauri", "qt"))
    groups = [(first, "公共支撑"), *[(item, "核心业务") for item in topic.functional_modules],
              (last, "公共支撑"), *[(item, "补充业务") for item in topic.additional_modules],
              *[(item, "公共支撑") for item in configured_support_modules(topic, config)]]
    modules = [dict(item, priority=item.get("priority", "必做"), kind=kind) for item, kind in groups]
    for item in modules:
        item["implementation"] = module_implementation(topic, item)
    return modules


def module_implementation(topic: Topic, item: dict) -> str:
    if topic.framework != "ruoyi_plus":
        return "专项实现"
    if item["kind"] != "公共支撑":
        return "业务二次开发"
    if item["name"] in ("账号与角色权限", "系统参数与基础字典"):
        return "框架复用＋业务配置"
    if item["name"] in ("业务查询与记录导出", "附件与证据文件管理", "操作审计与异常处置", "消息中心与待办提醒"):
        return "框架基础＋业务扩展"
    return "业务二次开发"


def validate_complete_scope(topic: Topic, config: dict) -> None:
    modules = functional_modules_for(topic, config)
    validate_module_items(topic.id, modules, require_priority=True)
    if len({item["name"] for item in modules}) != len(modules):
        raise ValueError(f"选题{topic.id}存在重复功能模块。")
    if not any(item["priority"] == "可选扩展" for item in modules):
        raise ValueError(f"选题{topic.id}未区分可选扩展范围。")


def scope_statistics(topics: list[Topic], config: dict) -> dict[str, int]:
    scopes = [functional_modules_for(topic, config) for topic in topics]
    counts = [len(modules) for modules in scopes]
    features = [sum(len(item["features"]) for item in modules) for modules in scopes]
    return {"modules": sum(counts), "features": sum(features),
            "min_modules": min(counts), "max_modules": max(counts),
            "min_features": min(features), "max_features": max(features),
            "required": sum(item["priority"] == "必做" for modules in scopes for item in modules),
            "optional": sum(item["priority"] == "可选扩展" for modules in scopes for item in modules)}


def render_function_scope(topic: Topic, config: dict, standalone: bool = False) -> str:
    modules = functional_modules_for(topic, config)
    required = sum(item["priority"] == "必做" for item in modules)
    heading = "## 功能模块与页面" if standalone else "### 3.1 功能模块与页面"
    details = "## 全部功能点与验收" if standalone else "### 3.2 全部功能点与验收"
    lines = [heading, "",
             f"本题共{len(modules)}个模块，其中{required}个必做、{len(modules)-required}个可选扩展。必做模块构成约定的完整交付范围，可选扩展另行排期。参与角色与管理授权应落实到具体操作。", "",
             "| 编号 | 功能模块 | 范围 | 层次 | 实现方式 | 参与角色 | 页面或工作台 |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    for index, item in enumerate(modules, start=1):
        lines.append(f"| M{index:02d} | {item['name']} | {item['priority']} | {item['kind']} | {item['implementation']} | {item['roles']} | {'、'.join(item['pages'])} |")
    lines.extend(("", details, ""))
    for index, item in enumerate(modules, start=1):
        level = "###" if standalone else "####"
        lines.extend((f"{level} M{index:02d} {item['name']}（{item['priority']}）", ""))
        lines.extend(f"- [ ] {topic.id:03d}-M{index:02d}-F{number:02d}：{feature}。"
                     for number, feature in enumerate(item["features"], start=1))
        lines.extend(("", f"**输入：** {item['inputs']}。", "",
                      f"**输出：** {item['outputs']}。", "",
                      f"**验收条件：** {item['acceptance']}", ""))
        if standalone:
            lines.append(render_design(module_design(topic, config, item, index - 1)))
    return "\n".join(lines)


def render_full_function_sheet(topic: Topic, config: dict, report_link: str) -> str:
    modules = functional_modules_for(topic, config)
    features = sum(len(item["features"]) for item in modules)
    return f"""# {topic.id:03d}｜{topic.title}完整功能清单

版本：{config['version']}，更新日期：{config['updated_at']}。

本清单列出本题约定范围内的全部模块，共{len(modules)}个模块、{features}个功能点。复选框用于实施追踪，初始未勾选，不表示功能已经实现。原先五个模块的M01—M05编号保留，补充模块从M06起列出。

使用者：{topic.roles}。管理设置应交由明确授权的管理角色。

范围约定：{topic.scope}可选扩展不作为基本版本验收的前置条件。

[查看对应开题报告]({report_link}) · [返回100题目录](../../README.md) · [查看功能总览](../../.github/resources/docs/功能模块总览.md)

{render_function_scope(topic, config, standalone=True)}

## 完整交付检查

- 必做功能点逐项确认，提供正常、无效输入、权限拒绝及重复操作的实际测试记录。
- 长任务支持可理解的进度、失败原因和停止方式；有数据变更的操作写明恢复或补偿条件。
- 通知、附件、导出和统计使用与主业务相同的对象授权范围。
- 数据设计覆盖实际采用的全部模块，不能把报告中的三张领域示意表当成完整数据库。
- 对新增配置、任务、消息、附件或审计分别确定接口或本地调用、持久化和错误处理。
- 测试、构建、部署、样例数据、使用手册与已知限制齐全，未实现功能保持未勾选。

文档维护备注：maorongkang@gmail.com。
"""


def render_technology_options(topic: Topic, config: dict) -> str:
    lines = ["### 4.1 后端或桌面实现候选", "",
             ("通用管理底座统一采用若依Plus，前端从其配套方案中选择。" if topic.framework == "ruoyi_plus"
              else "选定一条路线完成即可；候选方案用于按个人基础取舍，不要求同时实现。"), "",
             "| 候选 | 技术组合 | 适用依据 | 界面形态 |", "| --- | --- | --- | --- |"]
    for index, key in enumerate(stack_keys_for(topic, config)):
        stack = config["stacks"][key]
        ui = "PySide6原生界面" if stack["mode"] == "qt" else "Vue或React + TypeScript"
        if stack.get("framework") == "ruoyi_plus":
            ui = "配套Vue或配套React前端"
        lines.append(f"| {'推荐' if index == 0 else '可选'} | {stack['label']} | {stack['reason']} | {ui} |")
    lines.extend(("", "### 4.2 前端、语言与组件库", "",
                  f"当前推荐：**{frontend_for(topic, config)['label']}**。可选搭配如下：", "",
                  "| 框架与构建组合 | 开发语言 | 组件库 |", "| --- | --- | --- |"))
    for key in frontend_keys_for(topic, config):
        frontend = config["frontends"][key]
        library = config["component_libraries"][frontend["library"]]
        lines.append(f"| {frontend['label']} | {frontend['language']} | {library['label']} |")
    lines.extend(("", "TypeScript是开发语言，可搭配Vue或React。Element Plus、Ant Design Vue和Naive UI用于Vue；Ant Design用于React。Python原生桌面路线使用PySide6组件。切换运行形态时应同时调整界面与调用方式。", "",
                  "技术选择详见[技术栈选择指南](../../.github/resources/docs/技术栈选择指南.md)。框架更换后仍需保留本题的业务约束、数据口径和评价方法。", ""))
    if topic.framework == "ruoyi_plus":
        lines.extend(("本题的框架复用、业务二开和配套前端约定见[若依Plus开发约定](../../.github/resources/docs/若依Plus开发约定.md)。", ""))
    if topic.auxiliary_stack:
        lines.extend((f"辅助计算可采用{config['stacks'][topic.auxiliary_stack]['label']}，独立负责算法或分析，管理底座仍为若依Plus。", ""))
    if 31 <= topic.id <= 50 or topic.id >= 91:
        lines.extend(("采用Java、Node.js、Go或C#承载业务时，可保留Python离线分析或模拟器；若使用独立推理模块，需另行定义数据交换、超时与资源边界，并计入工作量。", ""))
    return "\n".join(lines)


def render_technology_guide(config: dict, source_file: dict) -> str:
    lines = ["# 技术栈选择指南", "",
             "本合集将研究方向、后端或桌面实现、前端框架、开发语言和组件库分别记录。通用管理类统一使用若依Plus及其配套前端；专项课题保留技术候选。功能与验证目标不随名称改变。", "",
             "具体采用范围、版本核查及二次开发约定见[若依Plus开发约定](若依Plus开发约定.md)。", "",
             "## 后端与桌面路线", "", "| 路线 | 实现说明 | 选用依据 | 官方资料 |",
             "| --- | --- | --- | --- |"]
    for stack in config["stacks"].values():
        source = source_file["sources"][stack["sources"][0]]
        lines.append(f"| {stack['label']} | {stack['detail']} | {stack['reason']} | [{source['title']}]({source['url']}) |")
    lines.extend(("", "## 前端与组件库搭配", "", "| 推荐组合 | 语言 | 官方组件库入口 |",
                  "| --- | --- | --- |"))
    for frontend in config["frontends"].values():
        library = config["component_libraries"][frontend["library"]]
        source = source_file["sources"][library["sources"][0]]
        lines.append(f"| {frontend['label']} | {frontend['language']} | [{library['label']}]({source['url']}) |")
    lines.extend(("", "## 选择与替换原则", "",
                  "- Vue 3与React是界面框架；TypeScript是语言；Vite是构建工具，三者职责不同。",
                  "- Vue使用Element Plus、Ant Design Vue或Naive UI；React使用Ant Design。一个项目优先选一种主组件库保持交互一致。",
                  "- 通用管理类保持若依Plus配套前后端；其他Web课题可按接口契约分别选择后端与界面。",
                  "- Tauri可搭配Vue或React和TypeScript；PySide6是Python原生桌面界面，切换时需要调整界面实现与本地调用。",
                  "- Web项目默认MySQL；本地离线工具默认SQLite。选择其他数据库需说明数据类型与部署依据。",
                  "- 数据或AI课题保留简单基线；非Python业务后端可通过离线文件或受控内部接口调用Python算法，额外集成成本应写入计划。",
                  "- 安装时核对所选版本的兼容性并锁定依赖；合集提供技术方案，没有安装或运行所有候选框架。", "",
                  "## 依照功能选择组件", "",
                  "表格、分页和筛选用于业务列表；Form用于输入与校验；Steps或Timeline展示流程；Upload只负责选择与进度，后端仍负责文件校验。长任务需要进度、取消和失败状态；空数据与无权限应分别展示。", "",
                  "[返回100题目录](../../../README.md) · [查看功能模块总览](功能模块总览.md)", "",
                  "文档维护备注：maorongkang@gmail.com。", ""))
    return "\n".join(lines)


def render_function_overview(rows: list[tuple[str, str, str, list[dict]]]) -> str:
    lines = ["# 100题功能模块总览", "",
             "本页列出100题的完整功能范围。每题按业务需要展开核心业务、补充业务与公共支撑，区分必做及可选扩展；页面、角色、输入输出、验收条件和可追踪功能编号见独立清单。", "",
             "[返回选题目录](../../../README.md) · [选择技术栈](技术栈选择指南.md)", ""]
    for title, path, full_path, modules in rows:
        required = sum(item["priority"] == "必做" for item in modules)
        lines.extend((f"## {title}", "", f"[打开完整功能清单]({full_path}) · [查看开题报告]({path})", "",
                      f"共{len(modules)}个模块：{required}个必做，{len(modules)-required}个可选扩展。", "",
                      "| 功能模块 | 范围 | 具体功能点 |", "| --- | --- | --- |"))
        lines.extend(f"| {item['name']} | {item['priority']} | {'；'.join(item['features'])} |" for item in modules)
        lines.append("")
    return "\n".join(lines)
