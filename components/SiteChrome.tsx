"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { contact } from "@/lib/content";
import { Icon } from "./Icon";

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
        <div className="row" style={{ flexWrap: "nowrap", gap: 10 }}>
          {overlay && <Link className="searchbtn" href="/journal" aria-label="Search the journal"><Icon name="search" size={18} /></Link>}
          <Link className={`${overlay ? "btn-l" : "btn"} sm cta`} href="/events">Save your spot</Link>
        </div>
      </div>
    </header>
  );
}

export function HeaderUnlessHome() {
  return usePathname() === "/" ? null : <SiteHeader />;
}

/** The landing page has its own footer design. */
function HomeFooter() {
  return (
    <footer className="homefoot">
      <div className="wrap top">
        <Link href="/" aria-label="Sacred Vitae home" className="logo"><img src="/brand/logo.png" alt="" /><span>sacred<br />vitae</span></Link>
        <nav aria-label="Footer">
          <Link className="flink" href="/journal"><Icon name="book" size={17} />Journal</Link>
          <Link className="flink" href="/events"><Icon name="calendar" size={17} />Events</Link>
          <Link className="flink" href="/about"><Icon name="camera" size={17} />About</Link>
          <Link className="flink" href="/about#contact"><Icon name="mail" size={17} />Contact</Link>
          <Link className="flink" href="/privacy">Privacy</Link>
          <Link className="flink" href="/admin/sign-in">Owner sign in</Link>
        </nav>
      </div>
      <div className="wrap base">
        <p>© {new Date().getFullYear()} Sacred Vitae. All rights reserved.</p>
        {contact.instagram && <p>Instagram · {contact.instagram}</p>}
      </div>
    </footer>
  );
}

export function SiteFooter() {
  const home = usePathname() === "/";
  if (home) return <HomeFooter />;
  return (
    <footer className="foot">
      <div className="wrap inner">
        <div className="stack">
          <p className="h2">Come move <em>with us.</em></p>
          <p className="contact">{contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}{contact.phone && <span>{contact.phone}</span>}{contact.instagram && <span>{contact.instagram}</span>}</p>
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
