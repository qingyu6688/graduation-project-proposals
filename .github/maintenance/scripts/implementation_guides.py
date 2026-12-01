"""把选题与模块资料展开为可追踪的逐功能设计参考，不填写虚构执行结果。"""

from __future__ import annotations

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from scripts.build_catalog import Topic


SUPPORT_STORAGE = {
    "账号与角色权限": ("identity_access", "account_id,role_id,object_id,expires_at,revoked_at"),
    "工作区与偏好配置": ("workspace_profile", "relative_path,config_json,version,updated_at"),
    "业务查询与记录导出": ("export_job", "owner_id,filter_json,status,file_hash,expires_at"),
    "任务历史与结果交付": ("task_history", "task_id,status,relative_path,file_hash,finished_at"),
    "系统参数与基础字典": ("setting_revision", "config_key,value_json,version,effective_at,actor_id"),
    "操作审计与异常处置": ("audit_event", "actor_id,object_id,event_type,result_code,occurred_at"),
    "业务统计与运行看板": ("metric_snapshot", "scope_id,metric_key,filter_json,sample_count,generated_at"),
    "数据备份与恢复演练": ("backup_manifest", "snapshot_id,file_hash,version,status,verified_at"),
    "附件与证据文件管理": ("attachment_record", "object_id,owner_id,file_hash,size_bytes,version"),
    "消息中心与待办提醒": ("notification_record", "recipient_id,event_id,object_id,read_at,expires_at"),
    "运行日志与错误排查": ("diagnostic_event", "task_id,result_code,redacted_json,occurred_at"),
    "执行资源与任务队列": ("execution_job", "task_id,status,limit_json,input_hash,started_at"),
    "临时数据清理与操作保护": ("cleanup_manifest", "relative_path,source_hash,status,confirmed_at"),
    "配置与索引迁移": ("migration_manifest", "version,source_hash,config_json,status,verified_at"),
    "使用指引与样例验证": ("sample_check", "sample_id,version,result_code,finished_at"),
}


def field_spec(name: str) -> dict:
    if name.endswith("_id"):
        kind, rule = "标识符", "非空时须引用存在且可访问的对象；身份与归属由可信上下文确定。"
    elif name.endswith(("_at", "_time")):
        kind, rule = "日期时间", "统一时区，校验先后关系；未发生的事件允许为空，不用当前时间伪装。"
    elif any(word in name for word in ("amount", "price", "balance", "cost")):
        kind, rule = "定点数", "明确单位与小数位，不用浮点数处理金额；范围按业务规则校验。"
    elif name.endswith(("_json", "parameters", "payload")):
        kind, rule = "结构化对象", "按字段白名单校验类型、嵌套深度和大小，不直接执行其中的脚本或命令。"
    elif any(word in name for word in ("count", "size", "version", "quantity", "row_no")):
        kind, rule = "整数或版本标识", "计数为非负整数，版本须与当前记录一致；超出范围明确拒绝。"
    elif any(word in name for word in ("status", "type", "result_code", "enabled")):
        kind, rule = "枚举", "只接受预先定义值，状态变化校验前置状态；未知值不能当作成功。"
    elif "path" in name:
        kind, rule = "路径", "规范化并解析真实路径后检查授权边界，拒绝越界和冲突覆盖。"
    elif "hash" in name:
        kind, rule = "摘要", "校验算法和编码，重新计算比对；摘要用于完整性验证，不替代访问权限。"
    else:
        kind, rule = "业务字段", "按输入含义确定类型与合法值；拒绝缺失必填项、非法编码和超长内容。"
    return {"name": name, "type": kind, "rule": rule}


def operation_for(feature: str) -> str:
    groups = [
        ("restore", ("恢复", "回滚", "迁移")),
        ("remove", ("删除", "清理", "撤销", "撤回", "作废", "解绑", "停用", "注销", "退出", "取消", "停止", "释放")),
        ("export", ("导出", "打包", "下载")),
        ("configure", ("配置", "设置", "分配", "维护", "修改", "修订", "启用", "冻结", "审核", "批准", "派工", "绑定", "纠正", "调整", "更新", "标注", "标记", "确认")),
        ("submit", ("提交", "上传", "新增", "登记", "接单", "拒单", "发起", "建立", "保存", "记录", "写入", "登录", "注册", "订阅", "预约", "评价")),
        ("run", ("执行", "运行", "重建", "计算", "解析", "识别", "生成", "合并", "监听", "校验", "检查", "导入", "重试", "重传", "刷新", "轮换", "切换", "转换", "核销", "下发", "发送", "归档")),
        ("read", ("查看", "查询", "检索", "预览", "显示", "展示", "列出", "搜索", "浏览", "比较", "对比", "回放", "读取")),
    ]
    # 未识别的动作不能默认视为只读，避免给有副作用的功能建议GET接口。
    return next((name for name, words in groups if any(word in feature for word in words)), "run")


def permission_for(topic: Topic, module: dict, feature: str, operation: str, desktop: bool) -> list[dict]:
    roles = module["roles"].split("、")
    manager = next((role for role in roles if any(word in role for word in ("管理员", "负责人", "主管", "维护", "店长", "秘书"))), roles[-1])
    administrative = any(word in feature for word in ("分配角色", "账号启停", "重置密码", "配置时区", "字典", "保留期限", "恢复历史配置"))
    result = []
    for role in topic.roles.split("、"):
        if role not in roles or administrative and role != manager:
            access = "不得执行本项；只提供职责范围内的查询，不因页面可见获得操作权限。"
        elif desktop:
            access = "在当前用户明确选择的工作区执行；再次核对路径、文件版本与操作确认。"
        elif operation == "read":
            access = "读取本人或明确授权对象；查询、统计、附件及导出沿用同一数据范围。"
        else:
            access = "取得本功能权限后执行；仍须检查对象归属、职责分配及前置状态。"
        result.append({"role": role, "access": access})
    result.append({"role": "未授权身份", "access": "拒绝；登录入口可匿名提交凭据，业务数据仍不可读取。" if not desktop else "未授权目录或对象一律拒绝，不扩大到系统目录。"})
    return result


def validation_for(module: dict, feature: str, operation: str, desktop: bool) -> list[str]:
    rules = [f"本项输入来自「{module['inputs']}」，只接收与「{feature}」有关的字段，其他字段拒绝或忽略并记录。"]
    if any(word in feature for word in ("文件", "上传", "附件", "导入", "目录", "路径")):
        rules.append("校验格式、大小、实际内容和来源权限；损坏文件单独报错，不按扩展名直接信任。")
    if any(word in feature for word in ("版本", "修订", "比较", "快照")):
        rules.append("核对基准版本与对象标识；旧版本不得覆盖新版本，差异保留来源。")
    if any(word in feature for word in ("时间", "日期", "时段", "到期", "超时", "班次")):
        rules.append("统一时区，检查起止顺序、有效期及重叠；到期事件只处理一次。")
    if operation in ("restore", "remove"):
        rules.append("先预览影响范围并明确确认；执行前再次检查引用与状态，取消不得变更数据。")
    elif operation == "read":
        rules.append("限制分页和排序字段；空结果明确展示，不用缓存结果绕过最新权限。")
    else:
        rules.append("校验必填、类型与业务状态；同一请求重复执行不能产生重复副作用，失败保留原因。")
    if desktop:
        rules.append("解析真实路径后限制在授权工作区；资源不足或取消时保留原始文件。")
    rules.append(f"本模块必须同时满足：{module['acceptance']}")
    return rules


def tests_for(topic: Topic, module: dict, feature: str, operation: str, desktop: bool) -> list[dict]:
    return [
        {"name": "正常路径", "steps": f"准备样例：{topic.data}在「{'、'.join(module['pages'])}」使用有效的{module['inputs']}，执行「{feature}」。",
         "expected": f"得到可核对的{module['outputs']}；核对{module['acceptance']}"},
        {"name": "无效输入", "steps": f"对「{feature}」分别提供缺失必填项、错误类型和边界外输入；涉及文件时再使用损坏样例。",
         "expected": "定位到具体输入或失败对象；不生成成功记录，不覆盖原数据，允许修正后重试。"},
        {"name": "权限边界", "steps": "分别使用每个列出的角色，对本人、已授权和未授权对象执行本项；检查直接调用同样受限。" if not desktop
         else "分别选择授权目录、目录外路径和指向目录外的链接；在操作前后检查原始文件。",
         "expected": "结果符合本项职责矩阵；未授权对象不得泄露内容或发生变化。"},
        {"name": "重复与失败恢复", "steps": f"连续两次执行「{feature}」，并构造输入版本变化或处理失败的情况，重新读取结果。",
         "expected": "读取结果与当前权限、版本一致，不产生写入副作用。" if operation == "read"
         else f"重复执行不产生重复副作用，失败可追溯且原数据可核对；专项约束：{topic.focus}"},
    ]


def module_design(topic: Topic, config: dict, module: dict, index: int) -> dict:
    mode = config["stacks"][topic.stack or config["categories"][(topic.id - 1) // 10]["stack"]]["mode"]
    desktop = mode in ("qt", "tauri")
    if module["kind"] == "核心业务":
        name, fields = topic.tables.split(";")[index - 1].split(":", 1)
    else:
        name, fields = SUPPORT_STORAGE.get(module["name"], (
            topic.api.split("/")[0].replace("-", "_") + "_supplement",
            "business_id,input_json,status,version,actor_id,updated_at"))
    resource = name.replace("_", "-")
    reuse = topic.framework == "ruoyi_plus" and module["implementation"].startswith("框架")
    storage = f"建议逻辑记录：{name}；关联本模块输入「{module['inputs']}」及输出「{module['outputs']}」。"
    if reuse:
        storage += "若依已有账户、字典、日志或附件存储优先复用；此名称不代表框架实际表名，不重复建表。"
    features = []
    for number, feature in enumerate(module["features"], 1):
        identifier = f"{topic.id:03d}-M{index + 1:02d}-F{number:02d}"
        operation = operation_for(feature)
        action = f"{operation}_f{number:02d}"
        if desktop:
            entry = f"本地调用建议：{name}.{action}(经校验参数)，由受控命令或任务服务执行；不为桌面操作额外开放HTTP接口。"
        elif reuse:
            entry = f"复用所选若依Plus版本对应服务，按{identifier}关联权限与业务校验；业务扩展建议服务方法{name}.{action}。"
        else:
            method = "GET" if operation == "read" else "POST"
            entry = f"建议入口：{method} /api/v1/{resource}/actions/{action.replace('_', '-')}；操作标识{identifier}。同一业务事务的功能可合并为一个接口。"
        features.append({"id": identifier, "permission": permission_for(topic, module, feature, operation, desktop),
                         "validation": validation_for(module, feature, operation, desktop), "entry": entry,
                         "data": f"关联{name}（{fields}）；只读操作不新增业务记录，变更操作保留对象、版本与结果。",
                         "tests": tests_for(topic, module, feature, operation, desktop)})
    return {"storage": storage, "fields": [field_spec(field) for field in fields.split(",")],
            "note": "以下为基于本题范围的建议设计与待执行测试，不是已存在接口、实际建表或通过记录；实施时确认字段类型、角色职责与接口合并方式。",
            "features": features}


def enrich_modules(topic: Topic, config: dict, modules: list[dict]) -> list[dict]:
    return [dict(module, design=module_design(topic, config, module, index)) for index, module in enumerate(modules)]


def render_design(design: dict) -> str:
    lines = ["<details>", "<summary>逐功能设计与验收参考</summary>", "", design["note"], "", design["storage"], "",
             "| 建议字段 | 类型或含义 | 校验约定 |", "| --- | --- | --- |"]
    lines.extend(f"| {field['name']} | {field['type']} | {field['rule']} |" for field in design["fields"])
    for feature in design["features"]:
        lines.extend(("", f"**{feature['id']} 实施参考**", "", feature["entry"], "", feature["data"], "",
                      "| 角色 | 建议权限与范围 |", "| --- | --- |"))
        lines.extend(f"| {item['role']} | {item['access']} |" for item in feature["permission"])
        lines.extend(("", "输入与状态校验：", ""))
        lines.extend(f"- {rule}" for rule in feature["validation"])
        lines.extend(("", "| 待执行用例 | 步骤 | 预期结果 |", "| --- | --- | --- |"))
        lines.extend(f"| {case['name']} | {case['steps']} | {case['expected']} |" for case in feature["tests"])
    lines.extend(("", "</details>", ""))
    return "\n".join(lines)
