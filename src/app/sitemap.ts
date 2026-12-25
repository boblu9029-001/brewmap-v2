import type { MetadataRoute } from "next"

import { COFFEE_REELS, SITE_URL } from "@/data/reels"

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/myths`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/calculator`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/beginner`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/champion`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/course`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/pricing`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/lab`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/lab/leaderboard`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.65,
    },
    {
      url: `${SITE_URL}/lab/scale`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ]

  const mythEpisodeRoutes: MetadataRoute.Sitemap = COFFEE_REELS.map(
    (episode) => ({
      url: `${SITE_URL}/myths/${episode.id}`,
      lastModified: new Date(episode.publishedAt),
      changeFrequency: "monthly",
      priority: 0.85,
    }),
  )

  return [...staticRoutes, ...mythEpisodeRoutes]
}
