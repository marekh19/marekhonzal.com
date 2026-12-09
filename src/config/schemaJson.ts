import { profile } from '@/config/profile'
import { defaultSeo } from '@/config/seo'
import { socials } from '@/config/socials'
import type { Post, Project } from '@/lib/types'

import { ROUTES } from './routes'

const IDS = {
  website: 'website',
  me: 'me',
} as const

type EntityId = (typeof IDS)[keyof typeof IDS]

const SITE_TITLE = defaultSeo.baseTitle
const SITE_DESCRIPTION = defaultSeo.metaDescription
const SAME_AS = socials.flatMap((s) => (s.id !== 'mail' ? [s.url] : []))
const CONTEXT = { '@context': 'https://schema.org' } as const

const createId = (id: EntityId, siteUrl: URL) => `${siteUrl.origin}#${id}` as const

export const createWebsiteSchema = (siteUrl: URL) =>
  ({
    ...CONTEXT,
    '@type': 'WebSite',
    '@id': createId(IDS.website, siteUrl),
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: siteUrl,
    inLanguage: 'en',
    publisher: { '@id': createId(IDS.me, siteUrl) },
  }) as const

export const createPersonSchema = (siteUrl: URL) =>
  ({
    ...CONTEXT,
    '@type': 'Person',
    '@id': createId(IDS.me, siteUrl),
    name: profile.name,
    jobTitle: defaultSeo.jobTitle,
    description: defaultSeo.personDescription,
    url: siteUrl,
    sameAs: SAME_AS,
  }) as const

type Crumb = {
  name: string
  path: string
}

export const createBreadcrumbSchema = (siteUrl: URL, crumbs: readonly Crumb[]) =>
  ({
    ...CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, siteUrl).toString(),
    })),
  }) as const

type ArticleInput = {
  type: 'BlogPosting' | 'Article'
  id: string
  path: string
  data: { title: string; description: string; createdAt: Date; updatedAt?: Date }
  keywords?: readonly string[]
  wordCount: number
}

const createArticleSchema = (
  siteUrl: URL,
  { type, id, path, data, keywords, wordCount }: ArticleInput,
) =>
  ({
    ...CONTEXT,
    '@type': type,
    '@id': new URL(`${path}#article`, siteUrl),
    url: new URL(path, siteUrl),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': new URL(path, siteUrl),
    },

    headline: data.title,
    description: data.description,
    image: [new URL(`/og/${id}.png`, siteUrl)],

    author: { '@id': createId(IDS.me, siteUrl) },
    publisher: { '@id': createId(IDS.me, siteUrl) },

    datePublished: data.createdAt.toISOString(),
    ...(data.updatedAt && { dateModified: data.updatedAt.toISOString() }),

    inLanguage: 'en',
    keywords,
    wordCount,
  }) as const

export const createBlogPostSchema = (siteUrl: URL, post: Post, wordCount: number) =>
  createArticleSchema(siteUrl, {
    type: 'BlogPosting',
    id: post.id,
    path: ROUTES.blog.post(post.id),
    data: post.data,
    keywords: post.data.tags,
    wordCount,
  })

export const createProjectSchema = (siteUrl: URL, project: Project, wordCount: number) =>
  createArticleSchema(siteUrl, {
    type: 'Article',
    id: project.id,
    path: ROUTES.projects.detail(project.id),
    data: project.data,
    keywords: project.data.technologies,
    wordCount,
  })
