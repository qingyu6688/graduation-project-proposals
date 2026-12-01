import { useEffect, useState, type JSX } from 'react';
import type { DocumentHeading } from '../types/document';

export function ReaderContents({ headings, label }: { headings: DocumentHeading[]; label: string }): JSX.Element {
  const [current, setCurrent] = useState('');
  const ids = headings.map((heading) => heading.id).join('|');
  useEffect(() => {
    let frame = 0;
    const update = (): void => {
      const items = ids.split('|').map((id) => document.getElementById(id)).filter((item): item is HTMLElement => !!item && item.getClientRects().length > 0);
      const preceding = items.filter((item) => item.getBoundingClientRect().top <= 160);
      setCurrent((preceding.at(-1) ?? items[0])?.id ?? '');
      frame = 0;
    };
    const schedule = (): void => { if (!frame) frame = requestAnimationFrame(update); };
    // 筛选或折叠模块会改变章节位置，即使没有滚动也要重新定位。
    const content = document.querySelector('.reader-content') ?? document.querySelector('.project-detail');
    const observer = new MutationObserver(schedule);
    if (content) observer.observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
    schedule();
    window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', schedule);
    return (): void => { observer.disconnect(); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, [ids]);
  return <nav className="document-contents" aria-label={label}>{headings.map((heading) =>
    <a key={heading.id} className={heading.depth === 3 ? 'subheading' : ''} href={`#${heading.id}`}
      aria-current={current === heading.id ? 'location' : undefined}>{heading.title}</a>)}</nav>;
}
