import { ServiceWorker } from "@/components/layout/service-worker";
import { PageTransition } from "@/components/transitions/page-transition";

/** Everything except the Studio shares one curtain, so it survives moving between these sections. */
export default function WebLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageTransition>
      {children}
      <ServiceWorker />
    </PageTransition>
  );
}
