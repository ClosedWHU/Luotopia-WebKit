/**
 * Zero-dependency TypeScript constants and CSS custom-property references
 * mirrored 1:1 with `@closedwhu/luotopia-tokens/*.css`.
 */

export const BRAND_TOKENS = {
  brandBlue: '#005bac',
  brandMountain: '#0e4675',
  brandGreen: '#0b674e',
  blue: '#005bac',
  sky: '#58a1f6',
  navy: '#0e1114',
  ice: '#e5f0fd',
  white: '#ffffff',
} as const;

export const BRAND_VARS = {
  brandBlue: 'var(--lt-brand-blue)',
  brandMountain: 'var(--lt-brand-mountain)',
  brandGreen: 'var(--lt-brand-green)',
  blue: 'var(--lt-blue)',
  sky: 'var(--lt-sky)',
  navy: 'var(--lt-navy)',
  ice: 'var(--lt-ice)',
  white: 'var(--lt-white)',
  font: 'var(--lt-font)',
  fontMono: 'var(--lt-font-mono)',
} as const;

export const PRODUCT_RADIUS_SCALE = {
  none: '0px',
  xs: '4px',
  sm: '6px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '20px',
  '3xl': '24px',
  full: '9999px',
  control: '8px',
  card: '12px',
  dialog: '16px',
  segment: '5px',
  medallion: '10px',
  squircle: '28%',
} as const;

export const PRODUCT_RADIUS_VARS = {
  none: 'var(--lt-radius-none)',
  xs: 'var(--lt-radius-xs)',
  sm: 'var(--lt-radius-sm)',
  md: 'var(--lt-radius-md)',
  lg: 'var(--lt-radius-lg)',
  xl: 'var(--lt-radius-xl)',
  '2xl': 'var(--lt-radius-2xl)',
  '3xl': 'var(--lt-radius-3xl)',
  full: 'var(--lt-radius-full)',
  control: 'var(--lt-control)',
  card: 'var(--lt-card)',
  dialog: 'var(--lt-dialog-radius)',
  segment: 'var(--lt-radius-segment)',
  medallion: 'var(--lt-radius-medallion)',
  squircle: 'var(--lt-radius-squircle)',
} as const;

export const MARKETING_RADIUS_SCALE = {
  xs: '4px',
  sm: '8px',
  md: '10px',
  control: '14px',
  nested: '18px',
  bar: '24px',
  card: '28px',
  group: '32px',
  full: '9999px',
  squircle: '28%',
} as const;

export const MARKETING_RADIUS_VARS = {
  xs: 'var(--lt-radius-xs)',
  sm: 'var(--lt-radius-sm)',
  md: 'var(--lt-radius-md)',
  control: 'var(--lt-radius-control)',
  nested: 'var(--lt-radius-nested)',
  bar: 'var(--lt-radius-bar)',
  card: 'var(--lt-radius-card)',
  group: 'var(--lt-radius-group)',
  full: 'var(--lt-radius-full)',
  squircle: 'var(--lt-radius-squircle)',
} as const;

export const SPACE_PX = {
  '0': 0,
  px: 1,
  '0-5': 2,
  '1': 4,
  '1-5': 6,
  '2': 8,
  '2-5': 10,
  '3': 12,
  '3-5': 14,
  '4': 16,
  '5': 20,
  '6': 24,
  '7': 28,
  '8': 32,
  '9': 36,
  '10': 40,
  '12': 48,
  '16': 64,
} as const;

export const SPACE_SCALE = {
  '0': '0px',
  px: '1px',
  '0-5': '0.125rem',
  '1': '0.25rem',
  '1-5': '0.375rem',
  '2': '0.5rem',
  '2-5': '0.625rem',
  '3': '0.75rem',
  '3-5': '0.875rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
  '7': '1.75rem',
  '8': '2rem',
  '9': '2.25rem',
  '10': '2.5rem',
  '12': '3rem',
  '16': '4rem',
} as const;

export const SPACE_VARS = {
  '0': 'var(--lt-space-0)',
  px: 'var(--lt-space-px)',
  '0-5': 'var(--lt-space-0-5)',
  '1': 'var(--lt-space-1)',
  '1-5': 'var(--lt-space-1-5)',
  '2': 'var(--lt-space-2)',
  '2-5': 'var(--lt-space-2-5)',
  '3': 'var(--lt-space-3)',
  '3-5': 'var(--lt-space-3-5)',
  '4': 'var(--lt-space-4)',
  '5': 'var(--lt-space-5)',
  '6': 'var(--lt-space-6)',
  '7': 'var(--lt-space-7)',
  '8': 'var(--lt-space-8)',
  '9': 'var(--lt-space-9)',
  '10': 'var(--lt-space-10)',
  '12': 'var(--lt-space-12)',
  '16': 'var(--lt-space-16)',
} as const;

export const CONTAINER_SCALE = {
  narrow: '48rem',
  reading: '56rem',
  standard: '72rem',
  workspace: '82rem',
} as const;

export const CONTAINER_VARS = {
  narrow: 'var(--lt-container-narrow)',
  reading: 'var(--lt-container-reading)',
  standard: 'var(--lt-container-standard)',
  workspace: 'var(--lt-container-workspace)',
} as const;

export const PRODUCT_DURATION_MS = {
  instant: 0,
  fast: 100,
  normal: 160,
  overlay: 200,
  moderate: 240,
  slow: 320,
  spin: 850,
  pulse: 1600,
} as const;

export const PRODUCT_DURATION_VARS = {
  instant: 'var(--lt-duration-instant)',
  fast: 'var(--lt-duration-fast)',
  normal: 'var(--lt-duration-normal)',
  overlay: 'var(--lt-duration-overlay)',
  moderate: 'var(--lt-duration-moderate)',
  slow: 'var(--lt-duration-slow)',
  spin: 'var(--lt-duration-spin)',
  pulse: 'var(--lt-duration-pulse)',
  quick: 'var(--lt-quick)',
  enter: 'var(--lt-enter)',
} as const;

export const PRODUCT_EASE = {
  default: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  out: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  emphasized: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  in: 'cubic-bezier(0.4, 0, 1, 1)',
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  linear: 'linear',
} as const;

export const PRODUCT_EASE_VARS = {
  default: 'var(--lt-ease)',
  out: 'var(--lt-ease-out)',
  emphasized: 'var(--lt-ease-emphasized)',
  inOut: 'var(--lt-ease-in-out)',
  in: 'var(--lt-ease-in)',
  spring: 'var(--lt-ease-spring)',
  linear: 'var(--lt-ease-linear)',
} as const;

export const PRODUCT_TRANSITION_VARS = {
  colors: 'var(--lt-transition-colors)',
  control: 'var(--lt-transition-control)',
  transform: 'var(--lt-transition-transform)',
} as const;

export const PRODUCT_FOCUS_VARS = {
  ring: 'var(--lt-ring)',
  ringWarning: 'var(--lt-ring-warning)',
  ringDanger: 'var(--lt-ring-danger)',
  ringSuccess: 'var(--lt-ring-success)',
  ringOffset: 'var(--lt-ring-offset)',
  ringHalo: 'var(--lt-ring-halo)',
  ringHaloWarning: 'var(--lt-ring-halo-warning)',
  ringHaloDanger: 'var(--lt-ring-halo-danger)',
  ringHaloSuccess: 'var(--lt-ring-halo-success)',
  focusRing: 'var(--lt-focus-ring)',
  focusRingWarning: 'var(--lt-focus-ring-warning)',
  focusRingDanger: 'var(--lt-focus-ring-danger)',
  focusRingSuccess: 'var(--lt-focus-ring-success)',
} as const;

export const INTERACTION_VARS = {
  tapHighlight: 'var(--lt-tap-highlight)',
  tapHighlightColor: 'var(--lt-tap-highlight-color)',
} as const;

export const MARKETING_DURATION_MS = {
  fast: 150,
  normal: 200,
  control: 250,
  moderate: 300,
  morph: 350,
  navbar: 400,
  lift: 450,
  fade: 500,
  reveal: 700,
  revealLift: 800,
} as const;

export const MARKETING_EASE = {
  emphasized: 'cubic-bezier(0.22, 1, 0.36, 1)',
  standard: 'ease',
  in: 'cubic-bezier(0.4, 0, 1, 1)',
  out: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  linear: 'linear',
} as const;

export const MARKETING_MOTION_VARS = {
  duration: {
    fast: 'var(--lt-duration-fast)',
    normal: 'var(--lt-duration-normal)',
    control: 'var(--lt-duration-control)',
    moderate: 'var(--lt-duration-moderate)',
    morph: 'var(--lt-duration-morph)',
    navbar: 'var(--lt-duration-navbar)',
    lift: 'var(--lt-duration-lift)',
    fade: 'var(--lt-duration-fade)',
    reveal: 'var(--lt-duration-reveal)',
    revealLift: 'var(--lt-duration-reveal-lift)',
  },
  ease: {
    emphasized: 'var(--lt-ease-emphasized)',
    standard: 'var(--lt-ease-standard)',
    in: 'var(--lt-ease-in)',
    out: 'var(--lt-ease-out)',
    inOut: 'var(--lt-ease-in-out)',
    linear: 'var(--lt-ease-linear)',
  },
} as const;

export type BrandTokens = typeof BRAND_TOKENS;
export type BrandTokenKey = keyof BrandTokens;
export type BrandVars = typeof BRAND_VARS;
export type BrandVarKey = keyof BrandVars;

export type ProductRadiusScale = typeof PRODUCT_RADIUS_SCALE;
export type ProductRadiusKey = keyof ProductRadiusScale;
export type ProductRadiusVars = typeof PRODUCT_RADIUS_VARS;

export type MarketingRadiusScale = typeof MARKETING_RADIUS_SCALE;
export type MarketingRadiusKey = keyof MarketingRadiusScale;
export type MarketingRadiusVars = typeof MARKETING_RADIUS_VARS;

export type SpacePx = typeof SPACE_PX;
export type SpaceScale = typeof SPACE_SCALE;
export type SpaceVars = typeof SPACE_VARS;
export type SpaceKey = keyof SpaceScale;

export type ContainerScale = typeof CONTAINER_SCALE;
export type ContainerVars = typeof CONTAINER_VARS;
export type ContainerKey = keyof ContainerScale;

export type ProductDurationMs = typeof PRODUCT_DURATION_MS;
export type ProductDurationKey = keyof ProductDurationMs;
export type ProductDurationVars = typeof PRODUCT_DURATION_VARS;

export type ProductEase = typeof PRODUCT_EASE;
export type ProductEaseKey = keyof ProductEase;
export type ProductEaseVars = typeof PRODUCT_EASE_VARS;

export type ProductTransitionVars = typeof PRODUCT_TRANSITION_VARS;
export type ProductTransitionKey = keyof ProductTransitionVars;

export type ProductFocusVars = typeof PRODUCT_FOCUS_VARS;
export type ProductFocusKey = keyof ProductFocusVars;

export type InteractionVars = typeof INTERACTION_VARS;
export type InteractionVarKey = keyof InteractionVars;

export type MarketingDurationMs = typeof MARKETING_DURATION_MS;
export type MarketingDurationKey = keyof MarketingDurationMs;
export type MarketingEase = typeof MARKETING_EASE;
export type MarketingEaseKey = keyof MarketingEase;
export type MarketingMotionVars = typeof MARKETING_MOTION_VARS;
