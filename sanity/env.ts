/** Everything Sanity needs is optional: without a project ID the site renders its bundled content. */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";
export const isSanityConfigured = projectId.length > 0;
