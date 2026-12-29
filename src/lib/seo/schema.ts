import { SITE_CONFIG } from '../site-config';

export interface BreadcrumbItem {
  name: string;
  href: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildOrganizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.siteUrl}/#organization`,
    name: `${SITE_CONFIG.nameZh} ${SITE_CONFIG.nameEn}`,
    url: `${SITE_CONFIG.siteUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_CONFIG.siteUrl}/favicon.svg`,
      width: 64,
      height: 64,
    },
    sameAs: [`https://t.me/${SITE_CONFIG.telegram.replace(/^@/, '')}`],
  };
}

export function buildWebsiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.siteUrl}/#website`,
    url: `${SITE_CONFIG.siteUrl}/`,
    name: `${SITE_CONFIG.nameZh} ${SITE_CONFIG.nameEn}`,
    inLanguage: 'zh-CN',
    publisher: { '@id': `${SITE_CONFIG.siteUrl}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_CONFIG.siteUrl}/search/?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.href.startsWith('http') ? item.href : `${SITE_CONFIG.siteUrl}${item.href}`,
    })),
  };
}

export function buildFaqSchema(faqs: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };
}
