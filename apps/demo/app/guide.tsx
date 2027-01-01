'use client';

import { useEffect, useRef, useState } from 'react';
import { Prism, useTokenize } from 'prism-react-renderer';
import { BrandMark, Button, LinkButton, Verbatim, toast } from '@closedwhu/luotopia-webkit';
import { Preferences } from './examples';

const sections = [
  ['overview', 'Workbench Bento'],
  ['setup', 'Setup & RSC'],
  ['tokens', 'Tokens & type'],
  ['dataviz', 'Data-Viz & Timeline'],
  ['selects', 'Select & Combobox'],
  ['tabs-nav', 'Tabs & Navigation'],
  ['overlays', 'Menus & Drawer'],
  ['button', 'Buttons & links'],
  ['profile', 'Card & Avatar'],
  ['field', 'TextField & errors'],
  ['controls', 'Switches & Tags'],
  ['table', 'DataTable & facts'],
  ['dialog', 'AlertDialog & Toast'],
  ['loading', 'Skeleton & Empty'],
  ['feedback', 'Banners & retry'],
  ['choices', 'ChoiceMenu (11)'],
  ['theme', 'Theme & FOUC'],
  ['language', 'Locale & RTL'],
  ['hooks', 'Hooks'],
] as const;

export function DemoHeader({ active }: { active: 'guide' | 'design' }) {
  return (
    <header className="mast lt-glass-chrome">
      <div className="wrap">
        <a
          className="brand-link"
          href={active === 'guide' ? '#overview' : '/'}
          onContextMenu={(event) => {
            event.preventDefault();
            toast({
              message: 'Official Luotopia brand tokens & mark rules live in /design/#brand-tokens',
              tone: 'info',
              actionLabel: 'Open /design',
              onAction: () => {
                window.location.href = '/design/#brand-tokens';
              },
            });
          }}
        >
          <BrandMark size={28} variant="squircle" />
          <Verbatim>
            Luotopia <strong>WebKit</strong>
          </Verbatim>
        </a>
        <div className="mast-actions">
          <LinkButton
            size="sm"
            variant={active === 'design' ? 'primary' : 'soft'}
            href={active === 'design' ? '/' : '/design/'}
          >
            <span className="design-nav-label">
              {active === 'design' ? 'Component docs' : 'Living Style Guide'}
            </span>
            <Verbatim mono>{active === 'design' ? '/' : '/design'}</Verbatim>
          </LinkButton>
          <Preferences />
        </div>
      </div>
    </header>
  );
}

export function Index() {
  const [current, setCurrent] = useState<string>('overview');
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const mobile = window.matchMedia('(max-width: 840px)');
    function collapse() {
      setExpanded(false);
    }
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
    const headings = sections
      .map(([id]) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    function update() {
      const end =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      const visible = headings.filter((node) => node.getBoundingClientRect().top <= 140);
      setCurrent(end ? 'hooks' : (visible[visible.length - 1]?.id ?? 'overview'));
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <nav
      className="index lt-scroll-area"
      aria-label="Demo sections"
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setExpanded(false);
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="index-toggle"
        aria-expanded={expanded}
        aria-controls="contents"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          setExpanded(!expanded);
        }}
      >
        <span>Contents</span> {sections.find(([id]) => id === current)?.[1]}
        <span aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      <div id="contents" data-expanded={expanded}>
        {sections.map(([id, label], index) => (
          <div key={id}>
            {index === 0 && <h2>Architecture</h2>}
            {index === 3 && <h2>Primitives</h2>}
            {index === 15 && <h2>Preferences</h2>}
            <a
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => {
                setExpanded(false);
                document.getElementById(id)?.focus({ preventScroll: true });
              }}
            >
              {label}
            </a>
          </div>
        ))}
      </div>
    </nav>
  );
}

const installCommand = { function: /^pnpm/, keyword: /\badd\b/, string: /@\S+/ };

export function Code({
  children,
  language = 'tsx',
}: {
  children: string;
  language?: 'tsx' | 'css' | 'shell';
}) {
  const lines = useTokenize({
    prism: Prism,
    language,
    code: children,
    grammar: language === 'shell' ? installCommand : Prism.languages[language],
  });
  const source = useRef<HTMLElement>(null);
  const [status, setStatus] = useState('Copy');

  useEffect(() => {
    if (status === 'Copy') return;
    const timer = window.setTimeout(() => setStatus('Copy'), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(children);
      setStatus('Copied');
      toast({ message: `Copied ${language.toUpperCase()} snippet`, tone: 'success', duration: 2400 });
    } catch {
      const selection = window.getSelection();
      if (source.current && selection) {
        selection.selectAllChildren(source.current);
        setStatus('Selected');
      } else {
        setStatus('Copy manually');
      }
    }
  }

  return (
    <div className="source">
      <div className="source-head">
        <span>{language}</span>
        <Button size="sm" variant="subtle" onClick={copy} aria-live="polite">
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <rect x="5" y="5" width="9" height="9" rx="2" />
            <path d="M3 11H2V3Q2 2 3 2H11V3" />
          </svg>
          {status}
        </Button>
      </div>
      <pre className="lt-scroll-area" tabIndex={0} aria-label={`${language} example`}>
        <code ref={source} translate="no">
          {lines.map((line, i) => (
            <span key={i}>
              {i > 0 && '\n'}
              {line.map((token, j) =>
                token.empty ? null : (
                  <span key={j} className={token.types.join(' ')}>
                    {token.content}
                  </span>
                ),
              )}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
