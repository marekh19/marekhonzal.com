import { profile } from './profile'

export const defaultSeo = {
  baseTitle: profile.name,
  jobTitle: 'Software engineer specializing in frontend architecture',
  personDescription: `${profile.role} at ${profile.employer.name} in ${profile.location.city}, ${profile.location.country}, focused on frontend architecture, state management, and developer experience.`,
  pageTitle: (title: string) => `${title} | ${defaultSeo.baseTitle}` as const,
  metaDescription: `I'm ${profile.name}, a software engineer specializing in frontend architecture, writing about state management, developer experience, and side projects`,
} as const

export const OG_FALLBACK_SLUG = 'base'

/** OG image dimensions — shared by the renderer and the meta tags. */
export const OG_IMAGE = { width: 1200, height: 630 } as const

export const staticPageOgFallback = {
  id: OG_FALLBACK_SLUG,
  data: {
    title: profile.name,
    description:
      'Software engineer specializing in frontend architecture - insights on state management, developer experience, and building scalable apps.',
  },
} as const
