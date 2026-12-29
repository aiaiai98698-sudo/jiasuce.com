import type { APIRoute } from 'astro';
import { ARTICLES_META } from '../lib/articles-meta';
import { SITE_CONFIG } from '../lib/site-config';

interface FeedItem {
  title: string;
  link: string;
  description: string;
  category: string;
  pubDate: string;
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc2822(isoDate: string): string {
  const d = new Date(`${isoDate}T08:00:00+08:00`);
  return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

export const GET: APIRoute = () => {
  const base = SITE_CONFIG.siteUrl;
  const pubDate = toRfc2822(SITE_CONFIG.siteUpdatedAt);

  const items: FeedItem[] = [
    {
      title: '多设备机场怎么选？手机、电脑、平板与家庭网络同时使用完整指南',
      link: `${base}/devices/multiple/`,
      description: '加速测 S++ 核心万字支柱：系统拆解多设备同时在线、设备绑定与在线 IP 区分、跨平台客户端协作、流量估算与品牌规则核对。',
      category: 'S++ 核心支柱',
      pubDate,
    },
    {
      title: '原创研究一：套餐月付资格研究（544 条报价分支复算）',
      link: `${base}/research/monthly-eligibility/`,
      description: '130 个含年付记录套餐中 55.38%（72/130）未见同套餐月付分支；其中 88.89%（64/72）所属品牌其他套餐有月付。',
      category: '原创研究',
      pubDate,
    },
    {
      title: '原创研究二：79 家机场品牌设备限制调查',
      link: `${base}/research/device-limits/`,
      description: '逐条统计明确设备上限（16 家）、商家声称不限（27 家）、未注明（35 家）与冲突冻结（1 家）分布及核验边界。',
      category: '原创研究',
      pubDate,
    },
    {
      title: '原创研究三：28 款代理客户端兼容性研究矩阵',
      link: `${base}/research/compatibility/`,
      description: '覆盖 Windows、macOS、Android、iOS、Linux 与路由器 6 大平台，区分客户端、内核、协议与订阅格式。',
      category: '原创研究',
      pubDate,
    },
    {
      title: '研究专题：560 条套餐价格与流量双值冲突全量审计',
      link: `${base}/research/conflicts/`,
      description: '全量公示自动化检出并冻结的双值冲突条目（含环球梯 JC-030-P11 650GB/1000GB），避免挑大数误导排序。',
      category: '原创研究',
      pubDate,
    },
    {
      title: '研究专题：79 家机场品牌资料记载年份与老牌核验',
      link: `${base}/research/brands-timeline/`,
      description: '可视化展示 79 家品牌资料记载年份分布，标注 JC-014 年份冲突与 JC-034 仅历史留档边界。',
      category: '原创研究',
      pubDate,
    },
    ...ARTICLES_META.map((art) => ({
      title: art.h1,
      link: `${base}/articles/${art.slug}/`,
      description: art.description || art.lead,
      category: art.category,
      pubDate,
    })),
  ];

  const itemsXml = items
    .map(
      (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid isPermaLink="true">${escapeXml(it.link)}</guid>
      <description>${escapeXml(it.description)}</description>
      <category>${escapeXml(it.category)}</category>
      <pubDate>${it.pubDate}</pubDate>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>加速测 JiasuCe — 深度指南与原创研究订阅源</title>
    <link>${base}/</link>
    <description>面向全球中文用户的机场设备匹配、客户端兼容性、套餐价格拆解与实证研究平台（标准 RSS 2.0 订阅源）。</description>
    <language>zh-CN</language>
    <lastBuildDate>${pubDate}</lastBuildDate>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
