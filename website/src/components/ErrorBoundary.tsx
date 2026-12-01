import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  componentDidCatch(): void {
    document.title = '页面加载遇到问题 · 毕设选题库';
  }
  render(): ReactNode {
    if (this.state.failed) return <main className="empty-state error-page"><h1>页面暂时未能加载</h1><p>可能是网络中断或页面已更新，请刷新后重试。</p>
      <button className="button button-primary" onClick={(): void => window.location.reload()}>重新加载</button>
      <a href="https://github.com/qingyu6688/graduation-project-proposals">直接访问 GitHub 资料库</a></main>;
    return this.props.children;
  }
}
