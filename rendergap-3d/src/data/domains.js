import {
  GraduationCap,
  Glasses,
  Gamepad2,
  Monitor,
  Code2,
  Building2,
} from 'lucide-react'

export const DEFAULT_DOMAIN = 'education'

export const DOMAIN_ORDER = [
  'education',
  'vr',
  'arcade',
  'desktop',
  'custom',
  'architecture',
]

export const DOMAINS = {
  education: {
    id: 'education',
    step: '01',
    icon: GraduationCap,
    accent: '#38bdf8',
    modelPath: '/models/education-v5.glb',
    cssVars: {
      '--accent': '#38bdf8',
      '--accent-glow': 'rgba(56, 189, 248, 0.36)',
      '--accent-soft': 'rgba(56, 189, 248, 0.13)',
    },
    lightPrimary: '#38bdf8',
    lightSecondary: '#0284c7',
    stagePose: {
      rotX: 0.12,
      rotY: -0.25,
      camZ: 7.4,
    },
  },
  vr: {
    id: 'vr',
    step: '02',
    icon: Glasses,
    accent: '#c084fc',
    modelPath: '/models/vr-optimized.glb',
    cssVars: {
      '--accent': '#c084fc',
      '--accent-glow': 'rgba(192, 132, 252, 0.36)',
      '--accent-soft': 'rgba(192, 132, 252, 0.13)',
    },
    lightPrimary: '#c084fc',
    lightSecondary: '#7e22ce',
    stagePose: {
      rotX: 0.08,
      rotY: 0.35,
      camZ: 7.1,
    },
  },
  arcade: {
    id: 'arcade',
    step: '03',
    icon: Gamepad2,
    accent: '#2dd4bf',
    modelPath: '/models/arcade.glb',
    cssVars: {
      '--accent': '#2dd4bf',
      '--accent-glow': 'rgba(45, 212, 191, 0.36)',
      '--accent-soft': 'rgba(45, 212, 191, 0.13)',
    },
    lightPrimary: '#2dd4bf',
    lightSecondary: '#0d9488',
    stagePose: {
      rotX: 0.14,
      rotY: 0.85,
      camZ: 7.3,
    },
  },
  desktop: {
    id: 'desktop',
    step: '04',
    icon: Monitor,
    accent: '#f59e0b',
    modelPath: '/models/desktop.glb',
    cssVars: {
      '--accent': '#f59e0b',
      '--accent-glow': 'rgba(245, 158, 11, 0.36)',
      '--accent-soft': 'rgba(245, 158, 11, 0.13)',
    },
    lightPrimary: '#f59e0b',
    lightSecondary: '#d97706',
    stagePose: {
      rotX: 0.06,
      rotY: 1.35,
      camZ: 7.2,
    },
  },
  custom: {
    id: 'custom',
    step: '05',
    icon: Code2,
    accent: '#fb7185',
    modelPath: '/models/custom.glb',
    cssVars: {
      '--accent': '#fb7185',
      '--accent-glow': 'rgba(251, 113, 133, 0.36)',
      '--accent-soft': 'rgba(251, 113, 133, 0.13)',
    },
    lightPrimary: '#fb7185',
    lightSecondary: '#e11d48',
    stagePose: {
      rotX: 0.1,
      rotY: 1.85,
      camZ: 7.4,
    },
  },
  architecture: {
    id: 'architecture',
    step: '06',
    icon: Building2,
    accent: '#34d399',
    modelPath: '/models/spatial.glb',
    cssVars: {
      '--accent': '#34d399',
      '--accent-glow': 'rgba(52, 211, 153, 0.36)',
      '--accent-soft': 'rgba(52, 211, 153, 0.13)',
    },
    lightPrimary: '#34d399',
    lightSecondary: '#059669',
    stagePose: {
      rotX: 0.16,
      rotY: 2.35,
      camZ: 7.5,
    },
  },
}

export function getDomainTheme(domainId) {
  return DOMAINS[domainId] || DOMAINS[DEFAULT_DOMAIN]
}
