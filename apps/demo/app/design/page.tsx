import type { Metadata } from 'next';
import { DemoHeader } from '../guide';
import { LivingStyleGuide } from './inspector';

export const metadata: Metadata = {
  title: 'Living Style Guide (/design) · Luotopia WebKit',
  description:
    'Live computed WCAG 2.2 AA/AAA contrast verification, OKLCH 12-step Luojia Slate scale, and high-density campus workspace compositions.',
};

export default function DesignPage() {
  return (
    <>
      <a className="skip" href="#design-main">
        Skip to style guide
      </a>
      <DemoHeader active="design" />
      <LivingStyleGuide />
    </>
  );
}
