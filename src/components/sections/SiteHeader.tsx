"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ProjectArt } from "@/components/art/ProjectArt";
import { ServiceArt } from "@/components/art/ServiceArt";
import { Wordmark } from "@/components/Wordmark";
import { mailto, navLinks, site } from "@/content/site";
import { ease, gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/tier";
import aboutPanels from "../../../public/images/about-panels.webp";
import approachTunnel from "../../../public/images/approach-tunnel.webp";
import heroSculpture from "../../../public/images/hero-sculpture.webp";

const previews: Record<string, ReactNode> = {
  "#work": <ProjectArt kind="orbit" chip={false} tilt="flat" />,
  "#services": (
    <div className="mx-auto h-full w-1/2">
      <ServiceArt kind="web" />
    </div>
  ),
  "#approach": <Image src={approachTunnel} alt="" fill sizes="400px" className="object-cover" />,
  "#about": <Image src={aboutPanels} alt="" fill sizes="400px" className="object-cover object-[50%_60%]" />,
  "#contact": <Image src={heroSculpture} alt="" fill sizes="400px" className="nx-sculpture-mask object-contain" />,
};

/** Centre of the MENU pill: the circle reveal grows from here. */
function originOf(el: HTMLElement | null) {
  const r = el?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth - 60, y: 40 };
}

/**
 * Header (spec §2.1, §6 Menu): hides on scroll down, returns on scroll up after
 * 80 px, turns to glass after the hero. MENU opens a modal dialog with a circle
 * reveal from the pill; Esc closes, focus is trapped and returns to MENU.
 */
export function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string>("#work");

  // Hide on scroll down / show on scroll up; glass after the hero.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const hero = document.getElementById("top");
      const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - header.offsetHeight : 600;
      header.dataset.glass = String(y > heroEnd);
      if (y > last + 2 && y > 80) header.dataset.hidden = "true";
      else if (y < last - 2 || y <= 80) header.dataset.hidden = "false";
      last = y;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback((then?: () => void) => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    const finish = () => {
      overlay.hidden = true;
      document.documentElement.style.overflow = "";
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
      then?.();
    };
    tl.current?.kill();
    if (prefersReducedMotion()) {
      gsap.to(overlay, { opacity: 0, duration: 0.15, onComplete: finish });
      return;
    }
    const { x, y } = originOf(triggerRef.current);
    gsap.to(overlay, {
      clipPath: `circle(0px at ${x}px ${y}px)`,
      duration: 0.4,
      ease: ease.exit,
      onComplete: finish,
    });
  }, []);

  const openMenu = () => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    overlay.hidden = false;
    document.documentElement.style.overflow = "hidden";
    setOpen(true);
    headerRef.current?.setAttribute("data-hidden", "false");
    const items = overlay.querySelectorAll("[data-menu-item]");
    tl.current?.kill();
    if (prefersReducedMotion()) {
      gsap.fromTo(overlay, { opacity: 0, clipPath: "none" }, { opacity: 1, duration: 0.15 });
      gsap.set(items, { clearProps: "all" });
    } else {
      const { x, y } = originOf(triggerRef.current);
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      tl.current = gsap
        .timeline()
        .fromTo(
          overlay,
          { opacity: 1, clipPath: `circle(0px at ${x}px ${y}px)` },
          { clipPath: `circle(${r}px at ${x}px ${y}px)`, duration: 0.6, ease: ease.emphasis },
        )
        .fromTo(
          items,
          { yPercent: 100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.6, ease: ease.enter, stagger: 0.06 },
          0.15,
        );
    }
    requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
  };

  // Esc + focus trap while open.
  useEffect(() => {
    if (!open) return;
    const overlay = overlayRef.current!;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const f = [...overlay.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter(
        (el) => el.offsetParent !== null,
      );
      if (!f.length) return;
      const first = f[0];
      const lastEl = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    close(() => {
      const target = document.querySelector(href);
      target?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      history.replaceState(null, "", href);
    });
  };

  return (
    <>
      <header
        ref={headerRef}
        data-hidden="false"
        data-glass="false"
        className="nx-header sticky top-0 z-40 border-b border-transparent transition-[transform,background-color,border-color,backdrop-filter] duration-[400ms] ease-[cubic-bezier(.2,.7,.1,1)]"
      >
        <div className="nx-container flex items-center justify-between gap-6 py-[18px] md:py-7">
          <a href="#top" className="nx-link text-[19px] md:text-[22px]" aria-label="NEXORA, back to top">
            <Wordmark />
          </a>
          <div className="flex items-center gap-7">
            <a href={mailto} className="nx-link hidden text-[14px] text-nx-text-3 lg:inline">
              {site.email}
            </a>
            <button
              ref={triggerRef}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={openMenu}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-nx-border bg-nx-surface/60 px-4 font-display text-[12px] font-medium tracking-[0.14em] transition-colors duration-200 hover:border-nx-accent hover:text-nx-lavender active:scale-[.98] md:gap-3 md:px-[18px] md:text-[13px]"
            >
              MENU
              <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M0 1h18M0 6h18M6 11h12" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={overlayRef}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden
        className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-nx-bg"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[200px] -left-[120px] size-[520px] rounded-full md:-bottom-[220px] md:-right-[180px] md:left-auto md:size-[760px]"
          style={{ background: "radial-gradient(circle, rgba(135,101,255,.4), rgba(10,10,15,0) 65%)" }}
        />
        <div className="nx-container relative flex items-center justify-between py-[18px] md:py-7">
          <a href="#top" onClick={(e) => go(e, "#top")} className="text-[19px] md:text-[22px]">
            <Wordmark />
          </a>
          <button
            ref={closeRef}
            type="button"
            onClick={() => close()}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-nx-accent bg-nx-accent/12 px-4 font-display text-[12px] font-medium tracking-[0.14em] md:gap-3 md:px-[18px] md:text-[13px]"
          >
            CLOSE
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
        </div>

        <div className="nx-container relative grid flex-1 grid-cols-1 content-between gap-8 pb-7 pt-9 lg:grid-cols-12 lg:content-start lg:gap-6 lg:pt-10">
          <nav aria-label="Main" className="lg:col-span-8">
            <ol className="flex flex-col lg:gap-1">
              {navLinks.map((l, i) => (
                <li key={l.href} className="overflow-hidden border-b border-nx-hairline lg:border-0">
                  <a
                    data-menu-item
                    href={l.href}
                    onClick={(e) => go(e, l.href)}
                    onMouseEnter={() => setPreview(l.href)}
                    onFocus={() => setPreview(l.href)}
                    className="group flex items-baseline gap-4 py-3.5 font-display text-[44px] font-medium leading-none tracking-[-0.035em] transition-colors duration-200 hover:text-nx-lavender focus-visible:text-nx-lavender md:text-[64px] lg:gap-7 lg:py-0 lg:text-[clamp(64px,6.4vw,92px)] lg:leading-[1.02] lg:tracking-[-0.04em]"
                  >
                    <span className="text-[13px] tracking-normal text-nx-text-4 transition-colors group-hover:text-nx-lavender group-focus-visible:text-nx-lavender lg:text-[14px]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {l.label}
                    <span aria-hidden="true" className="ml-2 hidden text-[40px] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:inline">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <aside className="flex flex-col gap-5 lg:col-span-4 lg:gap-10 lg:pt-6">
            <div
              aria-hidden="true"
              className="relative hidden aspect-video overflow-hidden rounded-[20px] border border-nx-border bg-nx-surface lg:block"
            >
              {previews[preview]}
              <p className="absolute bottom-4 left-5 rounded-full bg-nx-bg/70 px-3 py-1 text-[14px] text-nx-text-2">
                {navLinks.find((l) => l.href === preview)?.label}
              </p>
            </div>
            <a
              data-menu-item
              href={mailto}
              className="nx-btn-primary h-14 text-[16px] lg:h-auto lg:self-start lg:px-[30px] lg:py-5"
            >
              Start a project <span aria-hidden="true">↗</span>
            </a>
            <div data-menu-item className="hidden flex-col gap-2 text-[15px] lg:flex">
              <p className="type-label mb-1.5 text-nx-text-4">New projects</p>
              <a href={mailto} className="nx-link self-start">
                {site.email}
              </a>
            </div>
            <div data-menu-item className="flex justify-between text-[14px] text-nx-text-2 lg:justify-start lg:gap-5 lg:text-[15px]">
              {site.social.map((s) => (
                <a key={s.label} href={s.href} className="nx-link inline-flex min-h-11 items-center">
                  {s.label}
                </a>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
