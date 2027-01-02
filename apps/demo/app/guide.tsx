'use client';

import { useEffect, useRef, useState } from 'react';
import { Prism, useTokenize } from 'prism-react-renderer';
import { BrandMark, Button, LinkButton, Verbatim, toast } from '@closedwhu/luotopia-webkit';
import { Preferences } from './examples';

const sections = [
  ['overview', 'Overview'],
  ['setup', 'Installation'],
  ['tokens', 'Tokens & Typography'],
  ['dataviz', 'Data Visualization'],
  ['selects', 'Select & Combobox'],
  ['tabs-nav', 'Tabs & Navigation'],
  ['overlays', 'Overlays & Drawer'],
  ['button', 'Buttons & Links'],
  ['profile', 'Card & Avatar'],
  ['field', 'Input & TextField'],
  ['controls', 'Selection Controls'],
  ['table', 'DataTable'],
  ['dialog', 'Dialog & Toast'],
  ['loading', 'Skeleton & EmptyState'],
  ['feedback', 'Status & Retry'],
  ['choices', 'ChoiceMenu'],
  ['theme', 'Theme'],
  ['language', 'Language & RTL'],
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
              message: 'Brand mark usage and color tokens are on the Design Tokens page.',
              tone: 'info',
              actionLabel: 'View tokens',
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
            <span className="design-nav-full">
              {active === 'design' ? 'Components' : 'Design Tokens'}
            </span>
            <span className="design-nav-short">
              {active === 'design' ? 'Docs' : 'Tokens'}
            </span>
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
  const navRef = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('index-open', expanded);
    if (!expanded) {
      return () => {
        document.documentElement.classList.remove('index-open');
      };
    }
    const mobile = window.matchMedia('(max-width: 840px)');
    function collapse() {
      setExpanded(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      collapse();
      toggle.current?.focus({ preventScroll: true });
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Node && !navRef.current?.contains(target)) {
        collapse();
      }
    }
    if (mobile.addEventListener) {
      mobile.addEventListener('change', collapse);
    } else {
      mobile.addListener(collapse);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.documentElement.classList.remove('index-open');
      if (mobile.removeEventListener) {
        mobile.removeEventListener('change', collapse);
      } else {
        mobile.removeListener(collapse);
      }
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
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
      ref={navRef}
      className="index lt-scroll-area"
      aria-label="Demo sections"
      data-expanded={expanded}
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
            {index === 0 && <h2>Getting Started</h2>}
            {index === 3 && <h2>Components</h2>}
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
