import type { JSX } from 'react';
import { BookOpenText, Files, Code, Check, MagnifyingGlass } from '@phosphor-icons/react';
import { projects, repository, stats } from '../utils/catalog';
import { ProjectIcon } from './ProjectIcon';

export function Hero({ onOpen }: { onOpen: (id: number) => void }): JSX.Element {
  const featured = [projects[0], projects[40], projects[80]];
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-intro">
      <span className="hero-label"><BookOpenText size={17} /> 软件工程本科毕业设计资料库</span>
      <h1 id="hero-title">一个好选题，<br /><span>是毕设的好开始。</span></h1>
      <p>100 个具体可做的项目方向，配齐开题报告与完整功能清单。<br className="desktop-break" />从你熟悉的技术出发，找到适合自己的那一个。</p>
      <div className="hero-actions">
        <a className="button button-primary" href="#catalog"><MagnifyingGlass size={19} /> 探索全部选题</a>
        <a className="button button-outline" href={`${repository}/releases/latest`} target="_blank" rel="noreferrer"><Files size={19} /> 下载资料合集</a>
      </div>
    </div>
    <div className="showcase shell">
      <div className="showcase-header"><span><Code size={20} /> 从一个真实问题开始</span><span className="showcase-hint">精选方向 · 点击了解项目</span></div>
      <div className="featured-grid">
        {featured.map((project) => <button key={project.id} className="featured-project" onClick={(): void => onOpen(project.id)}>
          <span className="project-symbol"><ProjectIcon type={project.type} size={25} /></span>
          <span className="featured-meta">{project.category} <span>#{String(project.id).padStart(3, '0')}</span></span>
          <strong>{project.title}</strong><span className="featured-problem">{project.problem}</span>
          <span className="featured-bottom"><span>{project.backend} + {project.frontend}</span><span>{project.difficulty}</span></span>
        </button>)}
      </div>
      <div className="showcase-footer"><span><Check size={17} /> 每题附开题报告</span><span><Check size={17} /> 完整模块与验收条件</span><span><Check size={17} /> 资料免费阅读</span></div>
    </div>
    <div className="stats shell" aria-label="资料规模">
      {[[stats.projects, '个精选选题'], [stats.types, '种项目类型'], [stats.modules.toLocaleString(), '个功能模块项'], [stats.features.toLocaleString(), '个具体功能点']].map(([count, label]) =>
        <div key={label}><strong>{count}</strong><span>{label}</span></div>)}
    </div>
  </section>;
}
