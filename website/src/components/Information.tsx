import type { JSX } from 'react';
import { BookOpenText, ListChecks, Code, CheckCircle, Compass, Target, PencilLine, CaretDown, GraduationCap, GithubLogo } from '@phosphor-icons/react';
import { repository } from '../utils/catalog';

const guide = [
  { icon: Compass, title: '选一个熟悉的方向', text: '从你能接触到的真实问题出发，优先考虑已有技术基础、能获得数据的课题。' },
  { icon: Target, title: '划清核心功能范围', text: '对照完整功能清单，先实现必做模块，再根据时间决定可选扩展。' },
  { icon: PencilLine, title: '写成你自己的方案', text: '和导师确认范围，补充实际调研与参考文献，再按学校格式修改开题报告。' },
];
const questions = [
  ['这是可以直接运行的项目源码吗？', '这里提供100个选题的方案、开题报告草案与完整功能清单。各业务项目需要自行实现，调研、数据、实验和论文也需要本人完成。'],
  ['基础、进阶、挑战分别需要多久？', '单人完成核心功能的估算分别为6-8周、8-10周和10-12周。还需预留测试、论文和答辩时间，每份报告中都有14周的完整计划。'],
  ['技术栈可以更换吗？', '36个通用管理系统采用若依Plus，提供配套Vue或React路线。其他选题保留适合自身场景的技术候选，详见对应报告；筛选器只统计当前推荐方案。'],
  ['收藏的选题保存在哪里？', '收藏保存在当前浏览器，不需要注册，也不会上传。更换设备或清除浏览器数据后不会保留；可以复制项目链接，分享给导师或同学。'],
];

function Resources(): JSX.Element {
  return <section className="resources-section section" id="resources"><div className="shell resources-layout">
    <div className="resource-copy"><h2>不止一个题目，<br />还有完整的实现思路。</h2><p>从要解决的问题，到每个模块怎么验收，<br />把选题时最需要的信息放在一起。</p>
      <div className="resource-feature"><BookOpenText size={24} /><div><h3>开题报告</h3><p>背景与意义、研究内容、技术路线、初步设计、进度计划与参考资料。</p></div></div>
      <div className="resource-feature"><ListChecks size={25} /><div><h3>完整功能清单</h3><p>逐项说明角色、页面、输入输出和验收标准，区分必做与可选扩展。</p></div></div>
      <div className="resource-feature"><Code size={25} /><div><h3>多种技术选择</h3><p>Java、Python、React、Vue，以及Go、Rust等适合不同场景的路线。</p></div></div>
    </div>
    <div className="document-preview"><div className="document-label"><BookOpenText size={20} /> 开题报告节选 <span>001</span></div>
      <h3>校园报修管理系统</h3><p className="document-subtitle">研究内容与功能范围</p><div className="document-divider" />
      <h4>拟解决的问题</h4><p>群聊报修难以确认处理责任，返修与超时记录容易丢失。</p>
      <h4>核心研究模块</h4><ul>{['位置与故障申报', '技能与负载派工', '超时升级与返修追踪'].map((label) => <li key={label}><CheckCircle size={18} />{label}<span>必做</span></li>)}</ul>
      <div className="document-callout"><strong>验收不是“页面能打开”</strong><p>两人竞争接单时仅一人成功，改派保留原记录。</p></div>
      <a href={`${repository}/blob/main/${encodeURI('开题报告/01-校园服务/001-校园报修管理系统.md')}`} target="_blank" rel="noreferrer">阅读这份完整报告</a>
    </div>
  </div></section>;
}

function Guide(): JSX.Element {
  return <section className="shell section guide-section" id="guide"><div className="section-heading"><h2>把选题，变成可以落地的计划</h2><p>适合自己的，比看起来复杂的更重要。</p></div>
    <div className="guide-steps">{guide.map(({ icon: Icon, title, text }) => <div key={title} className="guide-step"><Icon size={28} weight="duotone" /><h3>{title}</h3><p>{text}</p></div>)}</div>
    <div className="guide-note"><BookOpenText size={20} /><p>所有资料都是开题阶段草案，请结合实际研究修改。</p>
      <a href={`${repository}/blob/main/${encodeURI('.github/resources/docs/选题指南.md')}`} target="_blank" rel="noreferrer">阅读选题指南</a></div>
  </section>;
}

function Faq(): JSX.Element {
  return <section className="shell section faq-section" id="faq"><div><h2>选题前，<br />你可能还想知道</h2><p>关于资料、技术和工作量。</p>
    <a className="text-action" href={`${repository}/issues`} target="_blank" rel="noreferrer"><GithubLogo size={20} /> 在 GitHub 反馈问题</a></div>
    <div className="faq-list">{questions.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}<CaretDown size={18} /></summary><p>{answer}</p></details>)}</div>
  </section>;
}

export function Information(): JSX.Element { return <><Resources /><Guide /><Faq /></>; }

export function Footer(): JSX.Element {
  return <footer className="site-footer"><div className="shell footer-main"><div><a href="#top" className="brand"><span className="brand-mark"><GraduationCap size={25} weight="fill" /></span>毕设选题库</a><p>从一个具体的问题，开始你的毕业设计。</p></div>
    <div className="footer-links"><a href={repository} target="_blank" rel="noreferrer">GitHub 仓库</a><a href={`${repository}/releases/latest`} target="_blank" rel="noreferrer">资料下载</a>
      <a href={`${repository}/blob/main/LICENSE.md`} target="_blank" rel="noreferrer">使用许可</a></div></div>
    <div className="shell footer-bottom"><span>© 2026 毕设选题库</span><span>100 个选题，留给你自己的实现。</span></div>
  </footer>;
}
