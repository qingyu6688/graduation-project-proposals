import type { AnchorHTMLAttributes, JSX } from 'react';
import { navigate, pageHref } from '../utils/navigation';
import { useLocation } from '../hooks/useLocation';

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  preserveFilters?: boolean;
}

export function SiteLink({ href, preserveFilters = true, onClick, children, ...props }: Props): JSX.Element {
  useLocation();
  const target = preserveFilters ? pageHref(href, window.location.search) : href;
  return <a {...props} href={target} onClick={(event): void => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(target);
  }}>{children}</a>;
}
