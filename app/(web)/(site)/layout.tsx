import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ScrollEffects } from "@/components/transitions/scroll-effects";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-60 rounded-lg bg-card px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <ScrollEffects />
    </>
  );
}
