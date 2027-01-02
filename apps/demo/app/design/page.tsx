import type { Metadata } from 'next';
import { DemoFooter } from '../footer';
import { DemoHeader } from '../guide';
import { LivingStyleGuide } from './inspector';

export const metadata: Metadata = {
  title: 'Design Tokens & Contrast · Luotopia WebKit',
  description:
    'OKLCH color scales, live WCAG 2.2 contrast ratios, brand mark specimens, and workspace compositions for Luotopia WebKit.',
};

export default function DesignPage() {
  return (
    <>
      <a className="skip" href="#design-main">
        Skip to main content
      </a>
      <DemoHeader active="design" />
      <LivingStyleGuide />
      <DemoFooter active="design" />
    </>
  );
}
