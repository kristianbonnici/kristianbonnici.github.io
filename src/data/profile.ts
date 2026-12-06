import type { ImageMetadata } from 'astro';
import type { Stage } from '../components/RoleBuddy.astro';

import nokia from '../assets/logos/nokia.jpg';
import amazon from '../assets/logos/amazon.jpg';
import aalto from '../assets/logos/aalto.png';
import fudan from '../assets/logos/fudan.png';
import orbos from '../assets/projects/orbos.png';
import trove from '../assets/projects/trove.png';
import harness from '../assets/projects/harness.png';
import harnessDark from '../assets/projects/harness-dark.png';

export const profile = {
  name: 'Kristian Bonnici',
  title: 'Senior Data Scientist @ Nokia',
  location: 'Espoo, Finland',
  description:
    'Kristian Bonnici is a senior data scientist at Nokia in Espoo, Finland, working on agentic engineering and building tools for coding agents.',
};

export type LinkId = 'email' | 'github' | 'linkedin';

export const links: Record<LinkId, { label: string; href: string; handle: string }> = {
  email: {
    label: 'Email',
    href: 'mailto:kristian.bonnici@outlook.com',
    handle: 'kristian.bonnici@outlook.com',
  },
  github: {
    label: 'GitHub',
    href: 'https://github.com/kristianbonnici',
    handle: 'kristianbonnici',
  },
  linkedin: {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/kristian-bonnici-b23bb5133/',
    handle: 'kristian-bonnici',
  },
};

/**
 * A project shows "Soon" until `href` is set; give it the repository or site
 * URL when it goes public and the card becomes a link.
 */
export type Project = {
  name: string;
  summary: string;
  icon: ImageMetadata;
  iconDark?: ImageMetadata;
  /** Tint behind the icon, as an OKLCH hue (0–360). */
  hue: number;
  platform: string;
  href?: string;
};

/** Not shown on the page for now; kept so the section can come back. */
export const projects: Project[] = [
  {
    name: 'OrbOS',
    summary: "Your Mac's voice, for you and your agents.",
    icon: orbos,
    hue: 260,
    platform: 'macOS',
  },
  {
    name: 'Trove',
    summary: 'Save references from anywhere on your Mac, and let your agents search them.',
    icon: trove,
    hue: 70,
    platform: 'macOS',
  },
  {
    name: 'Harness Inspector',
    summary: 'A small agent harness you can understand, with a live view of every step.',
    icon: harness,
    iconDark: harnessDark,
    hue: 150,
    platform: 'Python · React',
  },
];

export type Role = {
  title: string;
  type?: string;
  start: string;
  end?: string;
  /** The doodle character that appears when the role is hovered. */
  stage?: Stage;
};

export type Place = {
  name: string;
  logo?: ImageMetadata;
  /** Shown on a tile when there is no logo. */
  initials?: string;
  location: string;
  roles: Role[];
};

/** Dates are "YYYY-MM"; an entry without `end` is current. */
export const experience: Place[] = [
  {
    name: 'Nokia',
    logo: nokia,
    location: 'Espoo, Finland',
    roles: [
      { title: 'Senior Data Scientist', start: '2026-04', stage: 'senior' },
      { title: 'Data Scientist', start: '2023-04', end: '2026-04', stage: 'regular' },
      {
        title: 'Data Scientist Trainee',
        type: 'Internship',
        start: '2022-04',
        end: '2023-04',
        stage: 'trainee',
      },
    ],
  },
  {
    name: 'Amazon',
    logo: amazon,
    location: 'Luxembourg',
    roles: [
      { title: 'Business Intelligence Intern', type: 'Internship', start: '2021-04', end: '2021-10' },
    ],
  },
];

/** Text where some parts can be links: plain strings and `{ text, href }` pieces, in order. */
export type RichText = string | (string | RichLink)[];

/** A link inside a line of text; `icon` slides in before the text on hover. */
export type RichLink = { text: string; href: string; icon?: 'bulb' | 'brain' };

export type Study = {
  school: string;
  logo: ImageMetadata;
  degree: RichText;
  detail?: RichText;
  location: string;
  start: string;
  end: string;
};

export const education: Study[] = [
  {
    school: 'Aalto University',
    logo: aalto,
    degree: [
      'M.Sc., ',
      {
        text: 'Information and Service Management',
        href: 'https://www.aalto.fi/en/study-options/information-and-service-management-master-of-science-economics-and-business-administration',
        icon: 'bulb',
      },
    ],
    detail: [
      'Minor in ',
      {
        text: 'Machine Learning, Data Science and AI',
        href: 'https://www.aalto.fi/en/study-options/machine-learning-data-science-and-artificial-intelligence-master-of-science-technology',
        icon: 'brain',
      },
    ],
    location: 'Espoo, Finland',
    start: '2020',
    end: '2025',
  },
  {
    school: 'Fudan University',
    logo: fudan,
    degree: 'Exchange semester',
    detail: 'Econometrics, finance and the Chinese economy',
    location: 'Shanghai, China',
    start: '2020',
    end: '2020',
  },
  {
    school: 'Aalto University',
    logo: aalto,
    degree: 'B.Sc., Accounting',
    detail: 'Minor in Computer Science',
    location: 'Espoo, Finland',
    start: '2017',
    end: '2020',
  },
];
