"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";

export function SiteHeader({ overlay }: { overlay?: boolean }) {
  const path = usePathname();
  return (
    <header className={`sitehead ${overlay ? "overlay" : ""}`}>
      <div className="wrap inner">
        <Link href="/" aria-label="Sacred Vitae home" className="logo"><img src="/brand/logo.png" alt="" /><span>sacred<br />vitae</span></Link>
        <nav aria-label="Primary">
          {(["Journal", "Events", "About"] as const).map((t) => (
            <Link key={t} href={`/${t.toLowerCase()}`} className="nl" aria-current={path.startsWith(`/${t.toLowerCase()}`) ? "page" : undefined}>{t}</Link>
          ))}
        </nav>
        <Link className={`${overlay ? "btn-l" : "btn"} sm cta`} href="/events">Save your spot</Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { site } = useStore().data;
  return (
    <footer className="foot">
      <div className="wrap inner">
        <div className="stack">
          <p className="h2">Come move <em>with us.</em></p>
          <p className="contact"><a href={`mailto:${site.email}`}>{site.email}</a><span>{site.phone}</span><span>{site.instagram}</span></p>
        </div>
        <Link className="btn-l" href="/events">See what&rsquo;s on</Link>
      </div>
      <div className="wrap base">
        <span>© {new Date().getFullYear()} Sacred Vitae</span>
        <span className="row"><Link className="flink" href="/about#contact">Contact</Link><Link className="flink" href="/privacy">Privacy</Link><Link className="flink" href="/admin/sign-in">Owner sign in</Link></span>
      </div>
    </footer>
  );
}
