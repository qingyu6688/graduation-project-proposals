import { useEffect, useRef, useState, type JSX } from 'react';
import { BookOpenText, DownloadSimple, LinkSimple, CircleNotch, List, CaretDown } from '@phosphor-icons/react';
import { loadDocument } from '../api/documents';
import { documents, documentHeadings } from '../utils/documents';
import { downloadMarkdown } from '../utils/download';
import { projects } from '../utils/catalog';
import { restorePosition } from '../utils/navigation';
import { projectListTarget } from '../utils/collections';
import { reloadAfterImportFailure } from '../utils/importRecovery';
import type { DocumentContent } from '../types/document';
import type { Project } from '../types/catalog';
import { MarkdownDocument } from '../components/MarkdownDocument';
import { SiteLink } from '../components/SiteLink';
import { ProjectNavigation } from '../components/ProjectNavigation';
import { ProjectModules } from '../components/ProjectModules';
import { ReaderContents } from '../components/ReaderContents';

function FunctionDocument({ content, project }: { content: DocumentContent; project: Project }): JSX.Element {
  const prefix = content.markdown.split('## 功能模块与页面')[0];
  const suffix = content.markdown.slice(content.markdown.indexOf('## 完整交付检查'));
  return <><MarkdownDocument markdown={prefix} path={content.path} /><ProjectModules project={project} documentMode />
    <MarkdownDocument markdown={suffix} path={content.path} /></>;
}

function DocumentBody({ content, selection }: { content: DocumentContent; selection: Project[] }): JSX.Element {
  const [message, setMessage] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const project = projects.find((item) => item.id === content.project);
  const list = projectListTarget(window.location.search);
  const headings = documentHeadings(content.markdown);
  const kind = content.kind === 'report' ? '开题报告' : content.kind === 'functions' ? '完整功能清单' : '选题资料';
  useEffect(() => {
    document.title = `${content.title} · ${kind} · 毕设选题库`;
    heading.current?.focus({ preventScroll: true });
    restorePosition();
  }, [content.title, kind]);
  const copyLink = async (): Promise<void> => {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('阅读链接已复制'); }
    catch { setMessage('复制未成功，请复制浏览器地址栏中的链接。'); }
  };
  return <main id="top" className="reader-page shell">
    <div className="reader-breadcrumb"><SiteLink href={list.href}>{list.name}</SiteLink><span>/</span><span>{kind}</span>
      {project && <span className="project-id">#{String(project.id).padStart(3, '0')}</span>}</div>
    <header className="reader-heading"><span className="reader-eyebrow"><BookOpenText size={19} />{kind}</span>
      <h1 ref={heading} tabIndex={-1}>{project?.title ?? content.title}</h1>
      {project ? <p>{project.backend} · {project.frontend} · {project.difficulty} · 核心开发 {project.weeks}</p> : <p>在线阅读完整资料，也可以下载 Markdown 文件留存。</p>}
      <div className="reader-actions"><button className="button button-outline" onClick={(): void => downloadMarkdown(content)}><DownloadSimple size={19} /> {content.kind === 'functions' ? '下载原始清单' : '下载本篇'}</button>
        <button className="button button-quiet" onClick={(): void => { void copyLink(); }}><LinkSimple size={19} /> 复制阅读链接</button>
        <span role="status">{message}</span></div>
    </header>
    {project && <ProjectNavigation project={project} current={content.kind === 'report' ? 'report' : 'functions'} selection={selection} />}
    <div className="reader-layout">
      <aside className="reader-sidebar"><p><List size={19} /> 本篇目录</p><ReaderContents headings={headings} label="文档章节" />
        <SiteLink className="reader-back" href={list.href}>{list.label}</SiteLink></aside>
      <div className="reader-content"><details className="reader-mobile-contents"><summary>本篇目录<CaretDown size={18} /></summary><ReaderContents headings={headings} label="文档章节" /></details>
        <article className="document-paper" aria-label={`${kind}全文`}>{project && content.kind === 'functions'
          ? <FunctionDocument content={content} project={project} /> : <MarkdownDocument markdown={content.markdown} path={content.path} />}</article>
        <div className="reader-end"><span>已展示这份资料的全部内容。</span>{!project && <SiteLink href="#catalog">继续选择项目</SiteLink>}</div>
        {project && <ProjectNavigation project={project} current={content.kind === 'report' ? 'report' : 'functions'} selection={selection} placement="bottom" />}
      </div>
    </div>
  </main>;
}

export default function DocumentReader({ id, selection }: { id: string; selection: Project[] }): JSX.Element {
  const [content, setContent] = useState<DocumentContent | null>(null);
  const [failed, setFailed] = useState(false);
  const known = documents.some((item) => item.id === id);
  useEffect(() => {
    let cancelled = false;
    loadDocument(id).then((value) => { if (!cancelled) setContent(value); })
      .catch((error: unknown) => {
        if (!cancelled && !reloadAfterImportFailure(error)) setFailed(true);
      });
    return (): void => { cancelled = true; };
  }, [id]);
  if (!known || failed) return <main className="reader-page shell empty-state"><h1>{known ? '这份资料暂时未能加载' : '没有找到这份资料'}</h1>
    <p>{known ? '请检查网络后重试，或返回目录选择其他资料。' : '链接可能不完整，请从选题目录重新打开。'}</p>
    {known && <button className="button button-primary" onClick={(): void => window.location.reload()}>重新加载</button>}
    <SiteLink className="button button-outline" href="#catalog">返回选题目录</SiteLink></main>;
  if (!content) return <main className="reader-page shell loading-state" role="status"><CircleNotch size={24} /> 正在打开完整资料…</main>;
  return <DocumentBody content={content} selection={selection} />;
}
