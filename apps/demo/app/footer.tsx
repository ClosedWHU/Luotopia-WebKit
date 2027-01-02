import { Verbatim } from '@closedwhu/luotopia-webkit';
import { getBuildInfo } from '../lib/build-info';

export function DemoFooter({ active }: { active: 'guide' | 'design' }) {
  const build = getBuildInfo();
  const topHref = active === 'guide' ? '#overview' : '#design-main';

  return (
    <footer
      className={active === 'design' ? 'demo-footer demo-footer-standalone wrap' : 'demo-footer'}
    >
      <p className="demo-footer-meta" lang="en">
        <span className="demo-footer-item">
          &copy; {build.year} <Verbatim>ClosedWHU Team</Verbatim> · Code{' '}
          <a
            href="https://github.com/ClosedWHU/Luotopia-WebKit/blob/main/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
          >
            MIT
          </a>
        </span>
        <span className="demo-footer-sep" aria-hidden="true">
          ·
        </span>
        <span className="demo-footer-item" data-build-meta>
          <a href={build.commitUrl} target="_blank" rel="noopener noreferrer">
            Commit{' '}
            <span className="demo-footer-sha" translate="no">
              {build.shortHash}
            </span>
          </a>{' '}
          built at{' '}
          <time className="lt-tabular" dir="ltr" dateTime={build.builtAtIso}>
            {build.builtAt} UTC+8
          </time>
        </span>
      </p>
      <nav className="demo-footer-links" aria-label="Footer">
        <a href={active === 'guide' ? '/design/' : '/'}>
          {active === 'guide' ? 'Design Tokens' : 'Components'}
        </a>
        <a href="/marketing/">Marketing Surfaces</a>
        <a
          href="https://github.com/ClosedWHU/Luotopia-WebKit"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <a href={topHref}>Back to top</a>
      </nav>
    </footer>
  );
}
