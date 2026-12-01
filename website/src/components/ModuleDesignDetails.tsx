import { useState, type JSX } from 'react';
import type { FeatureDesign, ModuleDesign } from '../types/modules';

export function ModuleFieldDetails({ design, printing }: { design: ModuleDesign; printing: boolean }): JSX.Element {
  const [open, setOpen] = useState(false);
  return <details className="module-design" open={printing || open}>
    <summary onClick={(event): void => { event.preventDefault(); setOpen(!open); }}>模块数据与字段参考</summary>
    <p>{design.note}</p><p>{design.storage}</p>
    <div className="table-scroll" tabIndex={0} role="region" aria-label="模块字段参考，可横向滚动"><table>
      <thead><tr><th>字段</th><th>类型或含义</th><th>校验约定</th></tr></thead>
      <tbody>{design.fields.map((field) => <tr key={field.name}><td><code>{field.name}</code></td><td>{field.type}</td><td>{field.rule}</td></tr>)}</tbody>
    </table></div>
  </details>;
}

export function ModuleDesignDetails({ design, printing }: { design: FeatureDesign; printing: boolean }): JSX.Element {
  const [open, setOpen] = useState(false);
  return <details className="module-design feature-design" open={printing || open}>
    <summary onClick={(event): void => { event.preventDefault(); setOpen(!open); }}>实施参考 · 权限、校验与测试</summary>
    <p>{design.entry}</p><p>{design.data}</p>
    <div className="table-scroll" tabIndex={0} role="region" aria-label={`${design.id}权限参考，可横向滚动`}><table>
      <thead><tr><th>角色</th><th>建议权限与范围</th></tr></thead>
      <tbody>{design.permission.map((item) => <tr key={item.role}><td>{item.role}</td><td>{item.access}</td></tr>)}</tbody>
    </table></div>
    <h4>输入与状态校验</h4><ul>{design.validation.map((rule) => <li key={rule}>{rule}</li>)}</ul>
    <h4>待执行测试</h4><ol>{design.tests.map((test) => <li key={test.name}><strong>{test.name}</strong><p>{test.steps}</p><p>预期：{test.expected}</p></li>)}</ol>
  </details>;
}
