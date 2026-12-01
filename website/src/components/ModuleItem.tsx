import type { JSX } from 'react';
import { CaretDown, LinkSimple } from '@phosphor-icons/react';
import type { ProjectModule } from '../types/catalog';
import { featureCode, moduleAnchor, moduleCode } from '../utils/modules';
import { SiteLink } from './SiteLink';
import { ModuleDesignDetails, ModuleFieldDetails } from './ModuleDesignDetails';

interface Props {
  projectId: number; module: ProjectModule; index: number; features: readonly number[]; completed: readonly string[];
  open: boolean; printing: boolean; includeDesign: boolean; documentMode: boolean;
  toggleOpen: () => void; toggleFeature: (id: string) => void; copyLink: (id: string) => void;
}
export function ModuleItem({ projectId, module, index, features, completed, open, printing, includeDesign, documentMode, toggleOpen, toggleFeature, copyLink }: Props): JSX.Element {
  const anchor = moduleAnchor(module, index);
  return <details className="module-item" id={anchor} open={printing || open}>
    <summary onClick={(event): void => { event.preventDefault(); toggleOpen(); }}><span className="module-number">M{String(index + 1).padStart(2, '0')}</span>
      <strong>{module.name}</strong><span className={module.priority === '必做' ? 'required' : 'optional'}>{module.priority}</span><CaretDown size={17} aria-hidden="true" /></summary>
    <div className="module-content"><p className="module-roles">参与角色：{module.roles}</p>
      <p><b>层次</b>{module.kind} · {module.implementation}</p><p><b>页面</b>{module.pages.join('、')}</p>
      <div className="module-actions no-print"><button type="button" className="text-action" onClick={(): void => copyLink(anchor)}><LinkSimple size={16} />复制模块链接</button>
        {!documentMode && <SiteLink className="text-action" href={`?document=functions-${String(projectId).padStart(3, '0')}#${anchor}`}>打开对应清单章节</SiteLink>}</div>
      <ul className="tracked-features">{features.map((feature) => {
        const id = featureCode(projectId, index, feature);
        return <li id={id.toLowerCase()} key={id} className={completed.includes(id) ? 'feature-complete' : ''}>
          <label className="feature-check"><input type="checkbox" checked={completed.includes(id)} onChange={(): void => toggleFeature(id)}
            aria-label={`${id} ${module.features[feature]}，标记个人完成状态`} /><span>{module.features[feature]}<small>{id}</small></span></label>
          <button type="button" className="text-action feature-link no-print" aria-label={`复制${id}功能链接`} onClick={(): void => copyLink(id.toLowerCase())}>复制功能链接</button>
          <ModuleDesignDetails design={module.design.features[feature]} printing={printing && includeDesign} />
        </li>;
      })}</ul>
      <dl className="module-io"><div><dt>输入</dt><dd>{module.inputs}</dd></div><div><dt>输出</dt><dd>{module.outputs}</dd></div>
        <div><dt>验收</dt><dd>{module.acceptance}</dd></div></dl>
      <ModuleFieldDetails key={moduleCode(projectId, index)} design={module.design} printing={printing && includeDesign} />
    </div>
  </details>;
}
