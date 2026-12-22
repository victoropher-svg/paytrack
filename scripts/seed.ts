/**
 * Copies the bundled content into Sanity, so the Studio starts with the real
 * site instead of a blank page.
 *
 *   npm run seed               leaves existing documents alone
 *   npm run seed -- --replace  overwrites them, edits made in the Studio included
 */
import { createReadStream } from "node:fs";
import { basename, join } from "node:path";
import { createClient } from "next-sanity";
import { fallbackPages } from "../lib/content/fallback/pages";
import { fallbackPosts } from "../lib/content/fallback/posts";
import { landingPageToSanity, postToSanity } from "../lib/content/to-sanity";
import { apiVersion, dataset, projectId } from "../sanity/env";

const shouldReplace = process.argv.includes("--replace");

async function main() {
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) {
    throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_WRITE_TOKEN in .env.local first.");
  }
  const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false });

  const uploads = new Map<string, Promise<string>>();
  const uploadImage = (src: string) => {
    let upload = uploads.get(src);
    if (!upload) {
      const file = createReadStream(join(process.cwd(), "public", src));
      upload = client.assets.upload("image", file, { filename: basename(src) }).then(({ _id }) => _id);
      uploads.set(src, upload);
    }
    return upload;
  };

  const documents = await Promise.all([
    ...fallbackPages.map((page) => landingPageToSanity(page, uploadImage)),
    ...fallbackPosts.map((post) => postToSanity(post, uploadImage)),
  ]);
  for (const { _id, ...document } of documents) {
    if (shouldReplace) await client.createOrReplace({ _id: _id!, ...document });
    else await client.createIfNotExists({ _id: _id!, ...document });
    console.log(`✓ ${_id}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
