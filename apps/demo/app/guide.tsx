'use client';

import { useEffect, useRef, useState } from 'react';
import { Prism, useTokenize } from 'prism-react-renderer';
import { BrandMark, Button, LinkButton, Verbatim, toast } from '@closedwhu/luotopia-webkit';
import { formatVars } from '../i18n';
import { useDemoCopy } from '../i18n/client';
import { Preferences } from './examples';

const SECTION_KEYS = [
  ['overview', 'overview'],
  ['setup', 'setup'],
  ['tokens', 'tokens'],
  ['dataviz', 'dataviz'],
  ['selects', 'selects'],
  ['tabs-nav', 'tabsNav'],
  ['overlays', 'overlays'],
  ['button', 'button'],
  ['profile', 'profile'],
  ['field', 'field'],
  ['controls', 'controls'],
  ['table', 'table'],
  ['dialog', 'dialog'],
  ['loading', 'loading'],
  ['feedback', 'feedback'],
  ['choices', 'choices'],
  ['theme', 'theme'],
  ['language', 'language'],
  ['hooks', 'hooks'],
] as const;

export function SkipLink({ href }: { href: string }) {
  const { copy } = useDemoCopy();
  return (
    <a className="skip" href={href}>
      {copy.common.skipToMain}
    </a>
  );
}

export function DemoHeader({ active }: { active: 'guide' | 'design' }) {
  const { copy } = useDemoCopy();
  return (
    <header className="mast lt-glass-chrome">
      <div className="wrap">
        <a
          className="brand-link"
          href={active === 'guide' ? '#overview' : '/'}
          onContextMenu={(event) => {
            event.preventDefault();
            toast({
              message: copy.common.brandToastMessage,
              tone: 'info',
              actionLabel: copy.common.brandToastAction,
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
              {active === 'design' ? copy.common.navComponents : copy.common.navDesignTokens}
            </span>
            <span className="design-nav-short">
              {active === 'design'
                ? copy.common.navComponentsShort
                : copy.common.navDesignTokensShort}
            </span>
          </LinkButton>
          <Preferences />
        </div>
      </div>
    </header>
  );
}

export function Index() {
  const { copy } = useDemoCopy();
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
    const headings = SECTION_KEYS.map(([id]) => document.getElementById(id)).filter(
      (node): node is HTMLElement => Boolean(node),
    );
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

  const currentKey = SECTION_KEYS.find(([id]) => id === current)?.[1] ?? 'overview';

  return (
    <nav
      ref={navRef}
      className="index lt-scroll-area"
      aria-label={copy.guide.toc.ariaLabel}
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
        <span>{copy.guide.toc.contents}</span> {copy.guide.toc.sections[currentKey]}
        <span aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button>
      <div id="contents" data-expanded={expanded}>
        {SECTION_KEYS.map(([id, sectionKey], index) => (
          <div key={id}>
            {index === 0 && <h2>{copy.guide.toc.gettingStarted}</h2>}
            {index === 3 && <h2>{copy.guide.toc.components}</h2>}
            {index === 15 && <h2>{copy.guide.toc.preferences}</h2>}
            <a
              href={`#${id}`}
              aria-current={current === id ? 'location' : undefined}
              onClick={() => {
                setExpanded(false);
                document.getElementById(id)?.focus({ preventScroll: true });
              }}
            >
              {copy.guide.toc.sections[sectionKey]}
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
  const { copy } = useDemoCopy();
  const lines = useTokenize({
    prism: Prism,
    language,
    code: children,
    grammar: language === 'shell' ? installCommand : Prism.languages[language],
  });
  const source = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<'idle' | 'copied' | 'selected' | 'manual'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(children);
      setStatus('copied');
    } catch {
      const selection = window.getSelection();
      if (source.current && selection) {
        selection.selectAllChildren(source.current);
        setStatus('selected');
      } else {
        setStatus('manual');
      }
    }
  }

  const statusLabel =
    status === 'copied'
      ? copy.common.codeCopied
      : status === 'selected'
        ? copy.common.codeSelected
        : status === 'manual'
          ? copy.common.codeCopyManually
          : copy.common.codeCopy;

  return (
    <div className="source">
      <div className="source-head">
        <span translate="no">{language}</span>
        <Button size="sm" variant="subtle" onClick={handleCopy} aria-live="polite">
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
          {statusLabel}
        </Button>
      </div>
      <pre
        className="lt-scroll-area"
        tabIndex={0}
        aria-label={formatVars(copy.common.codeExampleAria, { lang: language })}
      >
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
