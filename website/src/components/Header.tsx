import { useState, type JSX } from 'react';
import { GraduationCap, GithubLogo, List, X, Moon, Sun, Desktop } from '@phosphor-icons/react';
import { repository } from '../utils/catalog';
import { useTheme } from '../hooks/useTheme';
import { SiteLink } from './SiteLink';
import { comparisonHref } from '../utils/collections';

export function Header({ favoriteCount, compared }: { favoriteCount: number; compared: number[] }): JSX.Element {
  const [menu, setMenu] = useState(false);
  const { theme, changeTheme } = useTheme();
  const ThemeIcon = theme === 'system' ? Desktop : theme === 'light' ? Sun : Moon;
  return <>
    <SiteLink className="skip-link" href="#catalog">跳到项目目录</SiteLink>
    <header className="header">
      <SiteLink href="#top" className="brand" aria-label="毕设选题库首页">
        <span className="brand-mark"><GraduationCap size={25} weight="fill" /></span>
        <span>毕设选题库</span><span className="brand-sub">100 个方向</span>
      </SiteLink>
      <nav className={menu ? 'nav nav-open' : 'nav'} aria-label="主导航">
        {[['#catalog', '项目目录'], ['?view=favorites', `我的收藏（${favoriteCount}）`], [comparisonHref(compared), `项目对比（${compared.length}）`], ['#resources', '资料说明'], ['#guide', '选题指南']].map(([href, label]) =>
          <SiteLink key={href} href={href} onClick={(): void => setMenu(false)}>{label}</SiteLink>)}
      </nav>
      <div className="header-actions">
        <button className="icon-button theme-button" aria-label={`主题：${theme === 'system' ? '跟随系统' : theme === 'light' ? '浅色' : '深色'}，点击切换`}
          onClick={(): void => changeTheme(theme === 'system' ? 'light' : theme === 'light' ? 'dark' : 'system')}>
          <ThemeIcon size={21} />
        </button>
        <a className="button button-small button-outline github-link" href={repository} target="_blank" rel="noreferrer" aria-label="GitHub 仓库">
          <GithubLogo size={19} /> GitHub
        </a>
        <button className="icon-button mobile-toggle" aria-label={menu ? '关闭导航' : '打开导航'}
          aria-expanded={menu} onClick={(): void => setMenu(!menu)}>{menu ? <X size={23} /> : <List size={23} />}</button>
      </div>
    </header>
  </>;
}
