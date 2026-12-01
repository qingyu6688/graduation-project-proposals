"""校验逐功能设计参考与原选题及运行形态的一致性。"""

import sys
import unittest
from pathlib import Path

MAINTENANCE_ROOT = Path(__file__).resolve().parents[1]
if str(MAINTENANCE_ROOT) not in sys.path:
    sys.path.insert(0, str(MAINTENANCE_ROOT))

from scripts.build_catalog import ROOT, load_catalog
from scripts.content_options import functional_modules_for
from scripts.implementation_guides import enrich_modules, field_spec, operation_for, render_design


class ImplementationGuideTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.config, _, cls.topics = load_catalog(ROOT)

    def modules(self, identifier):
        topic = self.topics[identifier - 1]
        return enrich_modules(topic, self.config, functional_modules_for(topic, self.config))

    def test_all_features_have_unique_reference_and_test_cases(self):
        identifiers = set()
        for topic in self.topics:
            for module in self.modules(topic.id):
                self.assertEqual(len(module['features']), len(module['design']['features']))
                for feature in module['design']['features']:
                    self.assertNotIn(feature['id'], identifiers)
                    identifiers.add(feature['id'])
                    self.assertEqual(len(feature['tests']), 4)
                    self.assertTrue(all(case['steps'] and case['expected'] for case in feature['tests']))
                    self.assertIn(topic.data, feature['tests'][0]['steps'])
                    self.assertTrue(feature['validation'] and feature['entry'] and feature['data'])
        self.assertEqual(len(identifiers), 5351)

    def test_core_records_use_original_domain_fields(self):
        modules = self.modules(1)
        self.assertEqual([field['name'] for field in modules[1]['design']['fields']], ['location', 'status', 'assignee_id', 'version'])
        self.assertIn('repair_order', modules[1]['design']['storage'])
        self.assertIn('dispatch_record', modules[2]['design']['storage'])

    def test_desktop_uses_local_calls_and_workspace_boundaries(self):
        for identifier in (55, 81, 83, 87):
            for module in self.modules(identifier):
                for feature in module['design']['features']:
                    self.assertTrue(feature['entry'].startswith('本地调用建议'))
                    self.assertNotIn('/api/v1/', feature['entry'])
                    self.assertTrue(any('授权工作区' in rule for rule in feature['validation']))

    def test_ruoyi_support_reuses_framework_and_business_remains_explicit(self):
        modules = self.modules(1)
        self.assertIn('不重复建表', modules[0]['design']['storage'])
        self.assertIn('复用所选若依Plus', modules[0]['design']['features'][0]['entry'])
        self.assertIn('/api/v1/', modules[1]['design']['features'][0]['entry'])
        roles = modules[0]['design']['features'][1]['permission']
        self.assertTrue(next(role for role in roles if role['role'] == '学生')['access'].startswith('不得执行'))

    def test_generated_markdown_keeps_design_as_reference_not_execution(self):
        text = render_design(self.modules(31)[1]['design'])
        self.assertIn('<details>', text)
        self.assertIn('待执行用例', text)
        self.assertIn('031-M02-F01', text)
        self.assertIn('数据提交人', text)

    def test_risky_operations_and_field_types_have_specific_constraints(self):
        self.assertEqual(operation_for('查看并撤销本人其他会话'), 'remove')
        self.assertEqual(operation_for('恢复前预览目标与覆盖范围并取得确认'), 'restore')
        self.assertEqual(operation_for('退出指定会话'), 'remove')
        self.assertEqual(operation_for('一人一号登录'), 'submit')
        self.assertEqual(operation_for('轮换刷新凭据'), 'run')
        self.assertEqual(operation_for('一票一次核销入场'), 'run')
        self.assertEqual(operation_for('查看处理结果'), 'read')
        self.assertEqual(operation_for('处理队列中的任务'), 'run')
        self.assertIn('定点数', field_spec('amount')['type'])
        self.assertIn('真实路径', field_spec('relative_path')['rule'])


if __name__ == '__main__':
    unittest.main()
