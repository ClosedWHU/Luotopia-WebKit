'use client';

import { useEffect, useRef, useState } from 'react';
import { Prism, useTokenize } from 'prism-react-renderer';

const sections = [
  ['overview', 'Overview'], ['setup', 'Setup'], ['tokens', 'Color & type'],
  ['button', 'Button'], ['profile', 'Avatar & Card'], ['field', 'TextField'],
  ['controls', 'Form controls'], ['dialog', 'Dialogs'], ['loading', 'Loading'], ['feedback', 'Feedback & retry'],
  ['choices', 'ChoiceMenu'], ['theme', 'ThemeSelector'], ['language', 'LanguageSelector'], ['hooks', 'Hooks'],
] as const;

export function Index() {
  const [current, setCurrent] = useState<string>('overview');
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!expanded) return;
    const mobile = window.matchMedia('(max-width: 840px)');
    function collapse() { setExpanded(false); }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      collapse();
      toggle.current?.focus({ preventScroll: true });
    }
    mobile.addEventListener('change', collapse);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      mobile.removeEventListener('change', collapse);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);
  useEffect(() => {
    const headings = sections.map(([id]) => document.getElementById(id)!);
    function update() {
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const visible = headings.filter(node => node.getBoundingClientRect().top <= 154);
      setCurrent(end ? 'hooks' : visible[visible.length - 1]?.id ?? 'overview');
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return <nav className="index" aria-label="Demo sections" onBlur={event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
  }}>
    <button ref={toggle} className="index-toggle" aria-expanded={expanded} aria-controls="contents"
      onClick={event => {
        event.currentTarget.focus({ preventScroll: true });
        setExpanded(!expanded);
      }}>
      <span>Contents</span> {sections.find(([id]) => id === current)?.[1]}
      <span aria-hidden="true">{expanded ? '−' : '+'}</span>
    </button>
    <div id="contents" data-expanded={expanded}>
      {sections.map(([id, label], index) => <div key={id}>
        {index === 0 && <h2>Getting started</h2>}
        {index === 3 && <h2>Components</h2>}
        {index === 8 && <h2>Preferences</h2>}
        <a href={`#${id}`} aria-current={current === id ? 'location' : undefined}
          onClick={() => { setExpanded(false); document.getElementById(id)?.focus({ preventScroll: true }); }}>
          {label}
        </a>
      </div>)}
    </div>
  </nav>;
}

const installCommand = { function: /^pnpm/, keyword: /\badd\b/, string: /@\S+/ };

export function Code({ children, language = 'tsx' }: { children: string; language?: 'tsx' | 'css' | 'shell' }) {
  const lines = useTokenize({ prism: Prism, language, code: children,
    grammar: language === 'shell' ? installCommand : Prism.languages[language] });
  const source = useRef<HTMLElement>(null);
  const [status, setStatus] = useState('Copy');
  useEffect(() => {
    if (status === 'Copy') return;
    const timer = window.setTimeout(() => setStatus('Copy'), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(children);
      setStatus('Copied');
    } catch {
      const selection = window.getSelection();
      if (source.current && selection) {
        selection.selectAllChildren(source.current);
        setStatus('Selected · copy manually');
      } else setStatus('Copy manually');
    }
  }
  return <div className="source">
    <div><span>{language}</span><button onClick={copy} aria-live="polite">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
        <rect x="5" y="5" width="9" height="9" rx="2"/><path d="M3 11H2V3Q2 2 3 2H11V3"/>
      </svg>{status}</button></div>
    <pre tabIndex={0} aria-label={`${language} example`}><code ref={source}>{lines.map((line, i) =>
      <span key={i}>{i > 0 && '\n'}{line.map((token, j) => token.empty ? null :
        <span key={j} className={token.types.join(' ')}>{token.content}</span>)}</span>)}</code></pre>
  </div>;
}
