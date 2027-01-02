export type DemoLocaleCode =
  | 'zh-Hans'
  | 'zh-Hant'
  | 'en'
  | 'ja'
  | 'ko'
  | 'es'
  | 'fr'
  | 'pt'
  | 'ru'
  | 'vi'
  | 'ar';

export interface DemoLocaleMeta {
  readonly value: DemoLocaleCode;
  readonly label: string;
  readonly dir?: 'ltr' | 'rtl';
}

export const DEMO_DEFAULT_LOCALE: DemoLocaleCode = 'zh-Hans';
export const DEMO_THEME_STORAGE_KEY = 'webkit.guide.theme';
export const DEMO_LEGACY_MARKETING_THEME_KEY = 'webkit.marketing.theme';
export const DEMO_THEME_COOKIE = 'lt-theme';
export const DEMO_LOCALE_STORAGE_KEY = 'webkit.guide.locale';
export const DEMO_LOCALE_COOKIE = 'lt-locale';
export const DEMO_FALLBACK_LOCALE_COOKIES = ['lt-language', 'luotopia_lang'] as const;

export const DEMO_LOCALES: readonly DemoLocaleMeta[] = [
  { value: 'zh-Hans', label: '简体中文' },
  { value: 'zh-Hant', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
  { value: 'ko', label: '한국어' },
  { value: 'es', label: 'Español' },
  { value: 'fr', label: 'Français' },
  { value: 'pt', label: 'Português' },
  { value: 'ru', label: 'Русский' },
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'ar', label: 'العربية', dir: 'rtl' },
];

export interface CampusSectorCopy {
  readonly label: string;
  readonly description: string;
}

export interface CourseOptionCopy {
  readonly title: string;
  readonly description: string;
}

export interface MarketingCopy {
  readonly pageTitle: string;
  readonly designTokens: string;
  readonly languageAria: string;
  readonly darkMode: string;
  readonly lightMode: string;
  readonly heroWord: string;
  readonly heroTail: string;
  readonly scrollHint: string;
  readonly subtitle: string;
  readonly primaryCta: string;
  readonly secondaryCta: string;
  readonly surfacesAria: string;
  readonly feature1Title: string;
  readonly feature1Desc: string;
  readonly feature2Title: string;
  readonly feature2Desc: string;
  readonly footerTagline: string;
  readonly footerNavHeading: string;
  readonly footerResourcesHeading: string;
  readonly navComponents: string;
  readonly navDesignTokens: string;
  readonly navMarketingSurfaces: string;
  readonly resGithub: string;
  readonly resNpm: string;
  readonly resHomepage: string;
}

export interface DemoCopy {
  readonly common: {
    readonly skipToMain: string;
    readonly guidePageTitle: string;
    readonly designPageTitle: string;
    readonly navComponents: string;
    readonly navComponentsShort: string;
    readonly navDesignTokens: string;
    readonly navDesignTokensShort: string;
    readonly marketingSurfaces: string;
    readonly github: string;
    readonly backToTop: string;
    readonly footerAria: string;
    readonly brandToastMessage: string;
    readonly brandToastAction: string;
    readonly notifications: string;
    readonly dismissNotification: string;
    readonly close: string;
    readonly cancel: string;
    readonly save: string;
    readonly done: string;
    readonly undo: string;
    readonly retry: string;
    readonly compact: string;
    readonly comfortable: string;
    readonly selectPlaceholder: string;
    readonly searchPlaceholder: string;
    readonly noMatches: string;
    readonly clearSelection: string;
    readonly addTagPlaceholder: string;
    readonly removeTagLabel: string;
    readonly themeLabel: string;
    readonly themeModes: {
      readonly auto: string;
      readonly light: string;
      readonly dark: string;
    };
    readonly languageLabel: string;
    readonly codeCopy: string;
    readonly codeCopied: string;
    readonly codeSelected: string;
    readonly codeCopyManually: string;
    readonly codeExampleAria: string;
  };
  readonly guide: {
    readonly toc: {
      readonly ariaLabel: string;
      readonly contents: string;
      readonly gettingStarted: string;
      readonly components: string;
      readonly preferences: string;
      readonly sections: {
        readonly overview: string;
        readonly setup: string;
        readonly tokens: string;
        readonly dataviz: string;
        readonly selects: string;
        readonly tabsNav: string;
        readonly overlays: string;
        readonly button: string;
        readonly profile: string;
        readonly field: string;
        readonly controls: string;
        readonly table: string;
        readonly dialog: string;
        readonly loading: string;
        readonly feedback: string;
        readonly choices: string;
        readonly theme: string;
        readonly language: string;
        readonly hooks: string;
      };
    };
    readonly heroLead: string;
    readonly quickLinksAria: string;
    readonly installationBtn: string;
    readonly setupHeading: string;
    readonly setupDesc: string;
    readonly tokensHeading: string;
    readonly tokensDesc: string;
    readonly typeH1: string;
    readonly typeH2: string;
    readonly typeBody: string;
    readonly datavizHeading: string;
    readonly selectsHeading: string;
    readonly selectsDesc: string;
    readonly tabsNavHeading: string;
    readonly tabsNavDesc: string;
    readonly overlaysHeading: string;
    readonly overlaysDesc: string;
    readonly buttonHeading: string;
    readonly buttonDesc: string;
    readonly profileHeading: string;
    readonly fieldHeading: string;
    readonly fieldDesc: string;
    readonly controlsHeading: string;
    readonly tableHeading: string;
    readonly tableDesc: string;
    readonly dialogHeading: string;
    readonly dialogDesc: string;
    readonly loadingHeading: string;
    readonly loadingDesc: string;
    readonly feedbackHeading: string;
    readonly feedbackDesc: string;
    readonly choicesHeading: string;
    readonly choicesDesc: string;
    readonly themeHeading: string;
    readonly themeDesc: string;
    readonly languageHeading: string;
    readonly languageDesc: string;
    readonly hooksHeading: string;
    readonly hooksDesc: string;
  };
  readonly examples: {
    readonly courseAxes: {
      readonly gain: string;
      readonly teaching: string;
      readonly interest: string;
      readonly workload: string;
    };
    readonly campusSectors: {
      readonly mainGroup: string;
      readonly medicalGroup: string;
      readonly liberalArts: CampusSectorCopy;
      readonly engineering: CampusSectorCopy;
      readonly information: CampusSectorCopy;
      readonly medicine: CampusSectorCopy;
    };
    readonly courseCatalog: {
      readonly csGroup: string;
      readonly mathGroup: string;
      readonly cs3021: CourseOptionCopy;
      readonly cs3054: CourseOptionCopy;
      readonly se3109: CourseOptionCopy;
      readonly ma2104: CourseOptionCopy;
    };
    readonly workbench: {
      readonly courseSubtitle: string;
      readonly vizAria: string;
      readonly tabRadar: string;
      readonly tabBars: string;
      readonly tabDist: string;
      readonly overallLabel: string;
      readonly reviewsCount: string;
      readonly ratingAria: string;
      readonly casVerified: string;
      readonly radarAria: string;
      readonly evalTitle: string;
      readonly labTooltip: string;
      readonly panelAria: string;
      readonly tabSubmit: string;
      readonly tabFilters: string;
      readonly enrolledCourseLabel: string;
      readonly courseSearchPlaceholder: string;
      readonly campusLabel: string;
      readonly seminarRatingLabel: string;
      readonly ratingSteps: readonly [string, string, string, string, string];
      readonly filterAria: string;
      readonly filterAll: string;
      readonly filterVerified: string;
      readonly filterArchived: string;
      readonly tagsLabel: string;
      readonly defaultTags: readonly [string, string];
      readonly syncIcalLabel: string;
      readonly syncIcalDesc: string;
      readonly scheduleTitle: string;
      readonly teamNames: readonly [string, string, string, string, string];
      readonly sessionDetailsBtn: string;
      readonly t1Time: string;
      readonly t1Title: string;
      readonly t1Meta: string;
      readonly t1Badge: string;
      readonly t2Time: string;
      readonly t2Title: string;
      readonly t2Desc: string;
      readonly t2Meta: string;
      readonly t2Badge: string;
      readonly t3Time: string;
      readonly t3Title: string;
      readonly t3Meta: string;
      readonly statMedianLabel: string;
      readonly statMedianDelta: string;
      readonly statMedianHint: string;
      readonly statPassLabel: string;
      readonly statPassDelta: string;
      readonly statPassHint: string;
      readonly icalBannerTitle: string;
      readonly icalBannerDesc: string;
      readonly drawerTitle: string;
      readonly drawerDesc: string;
      readonly copyIcalBtn: string;
      readonly copiedIcalToast: string;
      readonly envCheckTitle: string;
      readonly envCheckDesc: string;
      readonly gradingTitle: string;
      readonly gradingDesc: string;
    };
    readonly dataviz: {
      readonly distTitle: string;
      readonly datasetAria: string;
      readonly gradeBrackets: string;
      readonly starBreakdown: string;
      readonly photosTitle: string;
      readonly lightboxClose: string;
      readonly lightboxPrev: string;
      readonly lightboxNext: string;
      readonly lightboxZoom: string;
      readonly photo1Label: string;
      readonly photo1Caption: string;
      readonly photo2Label: string;
      readonly photo2Caption: string;
      readonly photo3Label: string;
      readonly photo3Caption: string;
    };
    readonly selects: {
      readonly campusLabel: string;
      readonly courseLookupLabel: string;
      readonly courseLookupHint: string;
    };
    readonly tabsNav: {
      readonly breadcrumbsAria: string;
      readonly bcHome: string;
      readonly bcSpaces: string;
      readonly bcCurrent: string;
      readonly tabsAria: string;
      readonly tabPosts: string;
      readonly tabSessions: string;
      readonly tabIcal: string;
      readonly postsBody: string;
      readonly sessionsBody: string;
      readonly icalBody: string;
      readonly paginationAria: string;
      readonly prevLabel: string;
      readonly nextLabel: string;
      readonly faq1Q: string;
      readonly faq1A: string;
      readonly faq2Q: string;
      readonly faq2A: string;
    };
    readonly overlays: {
      readonly threadActions: string;
      readonly moderationSharing: string;
      readonly pinTop: string;
      readonly pinnedToast: string;
      readonly unpinnedToast: string;
      readonly copyCanonical: string;
      readonly copiedCanonicalToast: string;
      readonly reportViolation: string;
      readonly reportToast: string;
      readonly icalSettings: string;
      readonly reminderOffsetTitle: string;
      readonly reminderOffsetDesc: string;
      readonly dishTooltip: string;
      readonly dishBtn: string;
      readonly shortcutsTitle: string;
      readonly openSelect: string;
      readonly navigate: string;
      readonly dismissPopup: string;
      readonly dishDrawerTitle: string;
      readonly dishDrawerDesc: string;
      readonly dishScoreLabel: string;
      readonly axisPortion: string;
      readonly axisValue: string;
      readonly axisSpeed: string;
    };
    readonly buttons: {
      readonly syncTimetable: string;
      readonly resetTooltip: string;
      readonly resetAria: string;
      readonly syncedCount: string;
      readonly variantAria: string;
      readonly sizeAria: string;
      readonly busyLabel: string;
    };
    readonly profile: {
      readonly avatarName: string;
      readonly personName: string;
      readonly personDept: string;
      readonly casVerified: string;
      readonly scopesGranted: string;
      readonly viewContributions: string;
      readonly avatarSizeAria: string;
    };
    readonly field: {
      readonly searchAria: string;
      readonly searchPlaceholder: string;
      readonly defaultQuery: string;
      readonly callbackLabel: string;
      readonly httpWarning: string;
      readonly keyNameLabel: string;
      readonly keyNameHint: string;
      readonly errKeyEmpty: string;
      readonly errKeyExists: string;
      readonly errKeyLong: string;
      readonly webhookLabel: string;
      readonly dnsVerified: string;
      readonly webhookHint: string;
    };
    readonly controls: {
      readonly tierAria: string;
      readonly tierRead: string;
      readonly tierWrite: string;
      readonly tierAdmin: string;
      readonly visibilityLabel: string;
      readonly visCampus: string;
      readonly visPublic: string;
      readonly tagsLabel: string;
      readonly defaultTags: readonly [string, string];
      readonly secretLabel: string;
      readonly showSecret: string;
      readonly hideSecret: string;
      readonly secretHint: string;
      readonly summaryLabel: string;
      readonly defaultNote: string;
      readonly moderationUpdates: string;
      readonly confirmAccuracy: string;
    };
    readonly table: {
      readonly openDataBadge: string;
      readonly filterHint: string;
      readonly densityAria: string;
      readonly caption: string;
      readonly colMethod: string;
      readonly colEndpoint: string;
      readonly colScope: string;
      readonly colQuota: string;
      readonly colUptime: string;
    };
    readonly dialogs: {
      readonly activeKey: string;
      readonly draftWithdrawn: string;
      readonly renameKeyBtn: string;
      readonly withdrawDraftBtn: string;
      readonly withdrawnToast: string;
      readonly restoredToast: string;
      readonly revokeKeyBtn: string;
      readonly renameTitle: string;
      readonly renameDesc: string;
      readonly keyNameLabel: string;
      readonly renamedToast: string;
      readonly revokeTitle: string;
      readonly revokePrompt: string;
      readonly revokedToast: string;
    };
    readonly loading: {
      readonly stateAria: string;
      readonly mediaAria: string;
      readonly optList: string;
      readonly optCard: string;
      readonly optDetail: string;
      readonly optTable: string;
      readonly optForm: string;
      readonly optInline: string;
      readonly optEmpty: string;
      readonly mediaNone: string;
      readonly mediaAvatar: string;
      readonly mediaThumb: string;
      readonly lblInline: string;
      readonly lblList: string;
      readonly lblDetail: string;
      readonly lblForm: string;
      readonly lblTable: string;
      readonly lblCard: string;
      readonly emptyTitle: string;
      readonly emptyDesc: string;
      readonly importBtn: string;
      readonly importToast: string;
    };
    readonly feedback: {
      readonly pendingTitle: string;
      readonly pendingDesc: string;
      readonly retryError: string;
      readonly seatsAvailable: string;
      readonly previewErrorBtn: string;
    };
    readonly theme: {
      readonly statusOutput: string;
      readonly tapLabel: string;
      readonly tapDesc: string;
      readonly resetSystem: string;
    };
    readonly language: {
      readonly statusOutput: string;
    };
    readonly density: {
      readonly densityAria: string;
      readonly course1: string;
      readonly course2: string;
      readonly course3: string;
    };
  };
  readonly design: {
    readonly themeMeta: string;
    readonly localeMeta: string;
    readonly heading: string;
    readonly subtitle: string;
    readonly brandHeading: string;
    readonly brandDesc: string;
    readonly lightSurface: string;
    readonly lightSurfaceRole: string;
    readonly darkSurface: string;
    readonly darkSurfaceRole: string;
    readonly slateRoles: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    readonly contrastLabels: {
      readonly canvasInk: string;
      readonly surfaceMuted: string;
      readonly surfaceSubtleInk: string;
      readonly primaryCta: string;
      readonly accentLink: string;
      readonly warningFill: string;
      readonly dangerCta: string;
      readonly successNotice: string;
      readonly warningNotice: string;
      readonly errorNotice: string;
      readonly inputBorder: string;
      readonly focusRing: string;
    };
    readonly catHeading: string;
    readonly catDesc: string;
    readonly catCourses: {
      readonly cs3021: string;
      readonly ma2104: string;
      readonly cs3054: string;
      readonly ph1012: string;
      readonly ge1108: string;
      readonly se3109: string;
      readonly ec2015: string;
      readonly bi1020: string;
    };
    readonly spatialHeading: string;
    readonly spatialDesc: string;
    readonly radiusRoles: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    readonly spaceCaption: string;
    readonly colToken: string;
    readonly colSize: string;
    readonly colScale: string;
    readonly colPrimaryRole: string;
    readonly spaceUsages: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    readonly containerCaption: string;
    readonly colContainerToken: string;
    readonly colMaxWidth: string;
    readonly colLayoutScope: string;
    readonly containerUsages: readonly [string, string, string, string];
    readonly motionTitle: string;
    readonly resetMotion: string;
    readonly replayMotion: string;
    readonly motionRoles: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    readonly workspaceHeading: string;
    readonly apiTitle: string;
    readonly stateAria: string;
    readonly stateData: string;
    readonly stateSkeleton: string;
    readonly stateEmpty: string;
    readonly stateError: string;
    readonly operationalBadge: string;
    readonly filterLabel: string;
    readonly rowDensityAria: string;
    readonly loadingEndpoints: string;
    readonly noKeysTitle: string;
    readonly noKeysDesc: string;
    readonly createKeyBtn: string;
    readonly keyCreatedToast: string;
    readonly apiErrorMsg: string;
    readonly apiTableCaption: string;
    readonly colMethod: string;
    readonly colEndpoint: string;
    readonly colScope: string;
    readonly colRemaining: string;
    readonly colUptime: string;
    readonly activeKeyPrefix: string;
    readonly dailyQuotaRemaining: string;
    readonly quotaValue: string;
    readonly revokeLabel: string;
    readonly withdrawDraft: string;
    readonly withdrewEditToast: string;
    readonly restoredEditToast: string;
    readonly formTitle: string;
    readonly copyCurlAria: string;
    readonly copiedCurlToast: string;
    readonly submittedToast: string;
    readonly stallLabel: string;
    readonly defaultStallName: string;
    readonly campusLabel: string;
    readonly casError: string;
    readonly casFix: string;
    readonly casVerifiedToast: string;
    readonly showSecret: string;
    readonly hideSecret: string;
    readonly secretHint: string;
    readonly casLinkedLabel: string;
    readonly submitLabel: string;
    readonly revokeDialogTitle: string;
    readonly revokeDialogPrompt: string;
    readonly revokedKeyToast: string;
  };
  readonly marketing: MarketingCopy;
}

export function formatVars(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (full, key: string) =>
    key in vars ? String(vars[key]) : full,
  );
}
