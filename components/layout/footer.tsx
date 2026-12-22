import { TransitionLink } from "@/components/transitions/transition-link";
import { Mark } from "@/components/ui/logo";
import { InstallButton } from "./install-button";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#features" },
      { label: "How it works", href: "/#how" },
      { label: "For freelancers", href: "/freelancers" },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Security", href: "/#security" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "About this concept", href: "/concept" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="wrap mt-18 flex flex-wrap justify-between gap-10 border-t border-line pt-18 pb-12">
      <div className="max-w-[340px]">
        <div className="flex items-center gap-2.5">
          <span className="brand-fill grid size-[34px] place-items-center rounded-[10px]">
            <Mark size={20} />
          </span>
          <span className="text-[22px] font-bold tracking-[-0.04em]">paytrack</span>
        </div>
        <p className="mt-4 text-[15px] leading-[1.55] text-mute">
          Made in Lagos for people whose money comes in many shapes and currencies.
        </p>
        <InstallButton className="press mt-5 h-11 rounded-full border border-line px-5 text-[15px] font-semibold" />
      </div>

      <nav aria-label="Footer" className="flex flex-wrap gap-x-16 gap-y-8 text-[15px]">
        {columns.map(({ title, links }) => (
          <div key={title}>
            <h2 className="eyebrow text-mute">{title}</h2>
            <ul className="mt-2">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <TransitionLink href={href} className="block py-1.5 transition-opacity hover:opacity-65">
                    {label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex w-full flex-wrap justify-between gap-3 border-t border-line pt-7 text-sm text-mute">
        <span>PayTrack is a portfolio project. The app works; the company is made up.</span>
        <span>Figures and names on this website are samples.</span>
      </div>
    </footer>
  );
}
