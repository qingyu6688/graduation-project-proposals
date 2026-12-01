import { useEffect, useState, type JSX } from 'react';
import { DownloadSimple, BookOpenText, ListChecks, Copy, EnvelopeSimple } from '@phosphor-icons/react';
import { createDocumentArchive, saveFile } from '../utils/download';
import { documentVersion } from '../utils/documents';
import { SiteLink } from '../components/SiteLink';

function Downloads(): JSX.Element {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const download = async (): Promise<void> => {
    setBusy(true);
    setMessage('正在准备资料…');
    try {
      const bytes = await createDocumentArchive((count, total) => setMessage(`正在准备资料 ${count} / ${total}`));
      saveFile(bytes, `毕设选题资料合集-v${documentVersion}.zip`, 'application/zip');
      setMessage('资料包已生成，请在浏览器的下载列表中查看。');
    } catch { setMessage('资料下载未完成，请检查网络后重试。'); }
    finally { setBusy(false); }
  };
  return <><span className="reader-eyebrow"><DownloadSimple size={20} /> 资料下载</span><h1>把资料留在手边。</h1>
    <p>100 份开题报告、100 份完整功能清单，以及选题指南与配套说明。<br />从本站下载，解压后可用 Markdown 阅读器继续查看。</p>
    <div className="download-inventory"><div><BookOpenText size={27} /><strong>100 份</strong><span>开题报告</span></div>
      <div><ListChecks size={28} /><strong>100 份</strong><span>完整功能清单</span></div></div>
    <button className="button button-primary" disabled={busy} onClick={(): void => { void download(); }}><DownloadSimple size={20} />{busy ? '正在整理资料…' : '下载完整资料包'}</button>
    <p className="resource-status" role="status">{message}</p><p className="download-note">当前资料版本 v{documentVersion} · ZIP 格式 · 包含文档，不包含业务项目源码</p>
    <div className="resource-page-links"><SiteLink href="?document=guide">先读选题指南</SiteLink><SiteLink href="?document=license">查看使用许可</SiteLink><SiteLink href="#catalog">返回选题目录</SiteLink></div></>;
}

function Feedback(): JSX.Element {
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState('');
  const email = 'maorongkang@gmail.com';
  const copy = async (text: string): Promise<void> => {
    try { await navigator.clipboard.writeText(text); setMessage('已复制，可以粘贴到邮件中。'); }
    catch { setMessage('复制未成功，请手动选择并复制内容。'); }
  };
  return <><span className="reader-eyebrow"><EnvelopeSimple size={20} /> 资料反馈</span><h1>帮这份资料更准确。</h1>
    <p>发现内容或链接问题，请写明选题编号、章节位置与具体情况。<br />在这里整理内容，再通过邮箱联系维护者。</p>
    <div className="feedback-contact"><span>{email}</span><button className="text-action" onClick={(): void => { void copy(email); }}><Copy size={18} />复制邮箱</button></div>
    <form onSubmit={(event): void => { event.preventDefault(); void copy(`毕设选题库资料反馈\n\n${feedback.trim()}`); }}>
      <label htmlFor="feedback-content">问题描述</label><textarea id="feedback-content" value={feedback} onChange={(event): void => setFeedback(event.target.value)}
        placeholder="例如：001 校园报修管理系统，开题报告第六节……" minLength={10} maxLength={3000} required rows={6} />
      <p className="download-note">仅在当前页面编辑，不会自动发送或保存反馈。</p>
      <button className="button button-primary" type="submit"><Copy size={19} />复制反馈内容</button>
    </form><p className="resource-status" role="status">{message}</p><SiteLink className="text-action" href="#faq">返回常见问题</SiteLink></>;
}

export default function ResourcePages({ view }: { view: string }): JSX.Element {
  const isFeedback = view === 'feedback';
  useEffect(() => { document.title = `${isFeedback ? '资料反馈' : '资料下载'} · 毕设选题库`; }, [isFeedback]);
  return <main id="top" className="resource-page shell"><div className="resource-page-inner">{isFeedback ? <Feedback /> : <Downloads />}</div></main>;
}
