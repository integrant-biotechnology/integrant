// Innovation content — mirrors cms/schemas/innovationItem.ts. /innovation
// leads with the Wassup ecosystem, then the biomedical and device programmes.
//
// Copy discipline (TGA + US pre-filing securities guidance) — hard rules:
//   · function only, plus a plain status label: 'In use' or 'In development';
//   · never timelines, valuations, metrics, peer names, customer or pilot
//     names, or any listing / investor language;
//   · no therapeutic, diagnostic or outcome claims — every output is drafted
//     for a person to review, and that person decides;
//   · canonical product names only (Doc, Secretary, First Opinion, Hive,
//     Genesis) — scripts/audit-copy.mjs fails on retired names and Horizon,
//     which is kept off the site;
//   · Wassup is an Integrant platform (ownership confirmed by Integrant, Oct 2026).

export type WassupGroup = 'clinical' | 'research';
export type WassupStatus = 'In use' | 'In development';

export interface WassupProduct {
  slug: string;
  name: string;
  /** One-word role, set as the card's readout line. */
  role: string;
  group: WassupGroup;
  status: WassupStatus;
  summary: string;
  /** What the product does — function language, one line each. */
  capabilities: string[];
  /** The human-review principle for this product, in a single sentence. */
  principle: string;
  /** 52×52 stroke pictogram (svg[data-draw] language). Decorative. */
  icon: string[];
  /** Section 03 matrix — what the product takes in and what it drafts, in
   *  words already used in this file (WASSUP_STEPS and the capabilities). */
  input: string;
  draft: string;
  /** Who decides — the noun from this product's own `principle`. */
  reviewer: string;
}

export const WASSUP_PLATFORM = {
  name: 'Wassup',
  heading: 'One ecosystem. Five products. Designed around human review.',
  body: 'Wassup is the Integrant clinical AI ecosystem: one architecture, with products built on top of it. Each product takes on one demanding part of clinical, medico-legal or research work: answering the practice line, drafting the operation note, preparing an expert report, surfacing the right case at the point of decision, organising translational evidence. The products are being built on a shared foundation, so identity, audit, model access and human review are designed once and shared across them.',
} as const;

/** The layered architecture drawn in section 01: products on a shared
 *  foundation, under one governance layer. Design language from the
 *  platform blueprint — these describe the architecture, not certifications. */
export const WASSUP_FOUNDATION = [
  { label: 'Identity & access', detail: 'Role-based access for users and services' , icon: ['M 18 26 m -8 0 a 8 8 0 1 0 16 0 a 8 8 0 1 0 -16 0', 'M 26 26 H 44', 'M 38 26 V 33', 'M 44 26 V 33'] },
  { label: 'Audit trail', detail: 'Designed to record inputs, outputs and sign-off' , icon: ['M 10 8 H 42 V 44 H 10 Z', 'M 16 17 H 20', 'M 25 17 H 36', 'M 16 26 H 20', 'M 25 26 H 36', 'M 16 35 H 20', 'M 25 35 H 36'] },
  { label: 'Model gateway', detail: 'A controlled route to the AI models used' , icon: ['M 6 26 H 18', 'M 34 26 H 46', 'M 18 14 H 34 V 38 H 18 Z', 'M 22 26 H 30', 'M 27 22 L 31 26 L 27 30'] },
  { label: 'Prompt registry', detail: 'Versioned, reviewed instructions' , icon: ['M 12 15 H 36 V 45 H 12 Z', 'M 17 9 H 41 V 39', 'M 18 25 H 30', 'M 18 32 H 30'] },
  { label: 'Evidence store', detail: 'Designed to hold the sources behind citations' , icon: ['M 12 12 C 12 6, 40 6, 40 12 C 40 18, 12 18, 12 12 Z', 'M 12 12 V 40 C 12 46, 40 46, 40 40 V 12', 'M 12 26 C 12 32, 40 32, 40 26'] },
  { label: 'Evaluation harness', detail: 'Outputs tested against agreed thresholds' , icon: ['M 8 42 H 44', 'M 13 42 V 30', 'M 21 42 V 22', 'M 29 42 V 26', 'M 37 42 V 14', 'M 8 19 H 44'] },
  { label: 'Human review', detail: 'Draft, review, approve — in one workflow' , icon: ['M 20 16 m -6 0 a 6 6 0 1 0 12 0 a 6 6 0 1 0 -12 0', 'M 8 42 C 8 30, 32 30, 32 42', 'M 34 28 L 39 33 L 47 24'] },
  { label: 'Notifications', detail: 'Alerts routed to the right person' , icon: ['M 16 36 V 24 C 16 15, 36 15, 36 24 V 36', 'M 12 36 H 40', 'M 22 41 C 22 46, 30 46, 30 41', 'M 26 10 V 15'] },
] as const;

export const WASSUP_GROUPS: { id: WassupGroup; label: string; lede: string }[] = [
  { id: 'clinical', label: 'Clinical & practice', lede: 'Products for the practice, the theatre and the medico-legal report.' },
  { id: 'research', label: 'Research', lede: 'Products for clinical decision support and translational research.' },
];

export const WASSUP_PRODUCTS: WassupProduct[] = [
  {
    slug: 'secretary',
    name: 'Wassup Secretary',
    role: 'Practice reception',
    group: 'clinical',
    status: 'In use',
    summary: 'An AI voice and reception service for the practice phone line. It is designed to answer calls outside practice hours and flag urgent matters to the practice team.',
    capabilities: [
      'Answers the practice line, including after hours, and identifies the caller against the patient list',
      'Records the reason for each call and takes post-operative and general messages',
      'Flags urgent calls and sends a text alert to the practice team',
      'Logs calls in a command centre for follow-up during practice hours',
    ],
    principle: 'Wassup Secretary takes the call; the practice team decides what happens next.',
    icon: ['M 15 9 C 10 9, 8 13, 9 19 C 12 31, 21 40, 33 43 C 39 45, 43 41, 42 37 L 38 31 L 32 33 C 26 31, 21 26, 19 20 L 21 14 Z', 'M 31 9 C 37 10, 42 15, 43 21', 'M 31 15 C 34 16, 36 18, 37 21'],
    input: 'Calls to the practice line',
    draft: 'A message',
    reviewer: 'The practice team',
  },
  {
    slug: 'doc',
    name: 'Wassup Doc',
    role: 'Clinical documentation',
    group: 'clinical',
    status: 'In development',
    summary: 'Ambient clinical documentation for orthopaedic and regenerative-medicine practice. Wassup Doc is being developed to turn the consultation or the case into structured draft records for the clinician to sign.',
    capabilities: [
      'Is being developed to transcribe the consultation or theatre audio',
      'Is being developed to draft structured clinical and operation notes',
      'Is being developed to assist with procedure coding',
      'Is being developed to retrieve relevant patient and clinical context',
    ],
    principle: 'Wassup Doc is being developed so that a note stays a draft until the clinician reviews and signs it.',
    icon: ['M 10 6 H 42 V 46 H 10 Z', 'M 16 14 H 36', 'M 16 21 H 36', 'M 16 28 H 30', 'M 15 38 C 20 32, 24 42, 29 36 C 32 32, 34 38, 38 35'],
    input: 'Consultation or theatre audio',
    draft: 'Clinical and operation notes',
    reviewer: 'The clinician',
  },
  {
    slug: 'first-opinion',
    name: 'Wassup First Opinion',
    role: 'Medico-legal reporting',
    group: 'clinical',
    status: 'In development',
    summary: 'Drafting support for independent medical expert reports, being developed to work from the clinical record bundle and the letter of instruction towards a report in the required court format.',
    capabilities: [
      'Is being developed to ingest and structure clinical record bundles',
      'Is being developed to draft responses question by question against the letter of instruction',
      'Is being developed to cite verifiable sources, each with an audit trail',
      'Is being developed to export in the solicitor-specified report format',
    ],
    principle: 'The qualified practitioner is intended to be the author of record and to sign each report.',
    icon: ['M 12 6 H 34 L 40 12 V 46 H 12 Z', 'M 34 6 V 12 H 40', 'M 18 17 H 32', 'M 18 24 H 34', 'M 18 31 H 25', 'M 32 37 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0'],
    input: 'Clinical record bundles and the letter of instruction',
    draft: 'A report in the required format',
    reviewer: 'The qualified practitioner',
  },
  {
    slug: 'hive',
    name: 'Wassup Hive',
    role: 'Clinical decision support',
    group: 'research',
    status: 'In development',
    summary: 'Clinical decision support being developed on a de-identified record of surgical decisions, to bring relevant references to the clinician during the consult.',
    capabilities: [
      'A data layer of de-identified clinical decisions, designed with data lineage',
      'A point-of-care surface, being explored for screen and spatial-computing devices',
      'A contributor opt-in and privacy framework in development',
    ],
    principle: 'Designed so that the system surfaces and the doctor decides.',
    icon: ['M 26 7 L 43 17 V 35 L 26 45 L 9 35 V 17 Z', 'M 26 7 V 26', 'M 9 35 L 26 26 L 43 35', 'M 26 26 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0'],
    input: 'De-identified clinical decisions',
    draft: 'Relevant references',
    reviewer: 'The doctor',
  },
  {
    slug: 'genesis',
    name: 'Wassup Genesis',
    role: 'Translational research',
    group: 'research',
    status: 'In development',
    summary: 'A structured decision engine for translational medicine, being developed to move a research question from clinical problem to an organised evidence package through a staged reasoning cascade.',
    capabilities: [
      'Staged outputs from problem definition through to a human-review checklist',
      'Evidence graded by source and strength; inference and assumption kept separate',
      'Multi-pass review gates designed to run before outputs are released',
      'An audit record of sources, reasoning, assumptions and gaps, designed into each output',
    ],
    principle: 'Genesis organises evidence for scientists, clinicians and regulators to judge. It does not replace them.',
    icon: ['M 7 11 H 21 V 21 H 31 V 31 H 45', 'M 7 11 V 41', 'M 31 41 L 36 46 L 46 36'],
    input: 'A research question',
    draft: 'An organised evidence package',
    reviewer: 'Scientists, clinicians and regulators',
  },
];

/** Section 04 — the governance design every product inherits. Framed as
 *  "designed with reference to": design alignment, never certification. */
export const WASSUP_GOVERNANCE = [
  { title: 'Australian privacy law', body: 'Being designed with reference to the Privacy Act 1988 and the Australian Privacy Principles, including APP 8 for cross-border disclosure.' , icon: ['M 26 6 L 42 12 V 26 C 42 36, 34 42, 26 46 C 18 42, 10 36, 10 26 V 12 Z', 'M 20 26 H 32 V 36 H 20 Z', 'M 22 26 V 22 C 22 17, 30 17, 30 22 V 26'] },
  { title: 'Breach readiness', body: 'Controls and records being designed to support the Notifiable Data Breaches scheme.' , icon: ['M 26 8 L 46 42 H 6 Z', 'M 26 20 V 31', 'M 26 36 V 37'] },
  { title: 'Security controls', body: 'Being designed with reference to ACSC Essential Eight guidance and ISO/IEC 27001 Annex A control themes.' , icon: ['M 8 14 H 44 V 38 H 8 Z', 'M 17 14 V 38', 'M 26 14 V 38', 'M 35 14 V 38', 'M 8 26 H 44'] },
  { title: 'Decision support', body: 'Clinical, legal and scientific outputs are intended as decision support for a qualified professional to review and approve.' , icon: ['M 26 8 V 44', 'M 16 44 H 36', 'M 10 14 H 42', 'M 10 14 L 4 28 H 16 Z', 'M 42 14 L 36 28 H 48 Z'] },
  { title: 'Traceable outputs', body: 'Designed to record sources, versions, reviewers and sign-off for product outputs.' , icon: ['M 18 26 L 12 32 C 8 36, 16 44, 20 40 L 26 34', 'M 34 26 L 40 20 C 44 16, 36 8, 32 12 L 26 18', 'M 22 30 L 30 22'] },
  { title: 'Health record boundary', body: 'Wassup does not connect to the My Health Record system.' , icon: ['M 26 26 m -16 0 a 16 16 0 1 0 32 0 a 16 16 0 1 0 -32 0', 'M 14 38 L 38 14'] },
] as const;

/** How every Wassup product works — function language only. Icons are stroke
 *  paths for svg[data-draw]. */
export const WASSUP_STEPS = [
  {
    index: '01',
    label: 'Capture',
    copy: 'Wassup is designed to take in what the task needs: a call, theatre audio or case documents.',
    icon: ['M 20 8 H 32 V 28 C 32 34, 20 34, 20 28 Z', 'M 14 24 C 14 36, 38 36, 38 24', 'M 26 36 V 44', 'M 18 44 H 34'],
  },
  {
    index: '02',
    label: 'Structure',
    copy: 'The input is organised into the sections the task requires.',
    icon: ['M 10 8 V 44', 'M 10 8 H 16', 'M 10 44 H 16', 'M 42 8 V 44', 'M 42 8 H 36', 'M 42 44 H 36', 'M 20 16 H 32', 'M 20 26 H 32', 'M 20 36 H 32'],
  },
  {
    index: '03',
    label: 'Draft',
    copy: 'A draft is prepared for review: a message, a note or a report.',
    icon: ['M 12 6 H 40 V 46 H 12 Z', 'M 18 14 H 34', 'M 18 21 H 34', 'M 18 28 H 34', 'M 18 35 H 28'],
  },
  {
    index: '04',
    label: 'Review & sign',
    copy: 'Designed so that a qualified person reviews the draft before it is relied on. Wassup drafts; the person decides.',
    icon: ['M 8 34 C 14 24, 18 40, 24 30 C 30 20, 32 36, 38 28 C 41 24, 43 30, 46 27'],
  },
] as const;

/** The R&D programmes, described by scope — never by claims or dates. */
export const RD_PROGRAMMES = [
  {
    title: 'Implant systems',
    body: 'Extending the fixation and fusion range region by region, with instrumentation designed alongside each implant.',
  },
  {
    title: 'Clinical software',
    body: 'The Wassup ecosystem: AI products for clinicians, practices and research, each built around human review.',
  },
  {
    title: 'Biologics',
    body: 'Graft materials and frame systems developed in consultation with the surgeons who specify them.',
  },
] as const;
