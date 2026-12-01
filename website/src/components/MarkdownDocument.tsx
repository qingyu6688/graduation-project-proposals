import type { JSX } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import { resolveDocumentLink } from '../utils/documents';
import { SiteLink } from './SiteLink';

export function MarkdownDocument({ markdown, path }: { markdown: string; path: string }): JSX.Element {
  return <div className="markdown-body"><Markdown remarkPlugins={[remarkGfm]}
    rehypePlugins={[rehypeRaw, [rehypeSanitize, { ...defaultSchema, clobberPrefix: '' }], rehypeSlug]}
    components={{
      a: ({ href = '', children }): JSX.Element => {
        const link = resolveDocumentLink(href, path);
        if (link.kind === 'reference') return <span className="reference-source">{children}
          {String(children) !== link.address && <span className="reference-address">（{link.address}）</span>}</span>;
        if (link.href.startsWith('#')) return <a href={link.href}>{children}</a>;
        return <SiteLink href={link.href}>{children}</SiteLink>;
      },
      table: ({ children }): JSX.Element => <div className="table-scroll" tabIndex={0} role="region" aria-label="资料表格，可横向滚动"><table>{children}</table></div>,
      img: ({ alt }): JSX.Element => <span className="reference-source">{alt || '资料图片'}</span>,
      input: ({ checked }): JSX.Element => <input type="checkbox" checked={checked} disabled aria-label={checked ? '已勾选的资料核对项' : '待勾选的资料核对项'} />,
    }}>{markdown}</Markdown></div>;
}
