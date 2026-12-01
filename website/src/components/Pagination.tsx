import type { JSX } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';

interface Props { page: number; pages: number; onChange: (page: number) => void; label?: string }

export function Pagination({ page, pages, onChange, label = '项目分页' }: Props): JSX.Element | null {
  if (pages <= 1) return null;
  return <nav className="pagination" aria-label={label}>
    <button className="icon-button" aria-label="上一页" disabled={page === 1} onClick={(): void => onChange(page - 1)}><CaretLeft size={18} /></button>
    {Array.from({ length: pages }, (_, index) => index + 1).map((number) => <button key={number} aria-label={`第${number}页`} aria-current={number === page ? 'page' : undefined}
      className={number === page ? 'page-button current' : 'page-button'} onClick={(): void => onChange(number)}>{number}</button>)}
    <button className="icon-button" aria-label="下一页" disabled={page === pages} onClick={(): void => onChange(page + 1)}><CaretRight size={18} /></button>
  </nav>;
}
