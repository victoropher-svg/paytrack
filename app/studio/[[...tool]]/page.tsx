import { isSanityConfigured } from "@/sanity/env";
import { Studio } from "./studio";

export { metadata, viewport } from "next-sanity/studio";

export const dynamic = "force-static";

export default function StudioPage() {
  if (isSanityConfigured) return <Studio />;

  return (
    <main className="wrap max-w-[640px] py-24">
      <h1 className="display text-4xl">Connect a Sanity project</h1>
      <p className="mt-4 text-lg leading-[1.6] text-ink-2">
        The Studio needs a project ID. Add <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> to <code>.env.local</code> and
        restart the server. The README has the full steps.
      </p>
    </main>
  );
}
