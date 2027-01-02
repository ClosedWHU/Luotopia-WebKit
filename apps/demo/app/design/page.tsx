import type { Metadata } from 'next';
import { getBuildInfo } from '../../lib/build-info';
import { DemoFooter } from '../footer';
import { DemoHeader, SkipLink } from '../guide';
import { LivingStyleGuide } from './inspector';

export const metadata: Metadata = {
  title: 'Design Tokens & Contrast · Luotopia WebKit',
  description:
    'OKLCH color scales, live WCAG 2.2 contrast ratios, brand mark specimens, and workspace compositions for Luotopia WebKit.',
};

export default function DesignPage() {
  const build = getBuildInfo();
  return (
    <>
      <SkipLink href="#design-main" />
      <DemoHeader active="design" />
      <LivingStyleGuide />
      <DemoFooter active="design" build={build} />
    </>
  );
}
