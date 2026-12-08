"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { siteContent } from "@/lib/site-content";

function subscribeToSessionCookie(onStoreChange: () => void) {
  window.addEventListener("focus", onStoreChange);
  document.addEventListener("visibilitychange", onStoreChange);
  return () => {
    window.removeEventListener("focus", onStoreChange);
    document.removeEventListener("visibilitychange", onStoreChange);
  };
}

function getSessionCookieSnapshot() {
  return document.cookie.includes("effecom_session");
}

function localHref(href: string, pathname: string) {
  if (!href.startsWith("#")) return href;
  return pathname === "/" ? href : `/${href}`;
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const hasSession = useSyncExternalStore(
    subscribeToSessionCookie,
    getSessionCookieSnapshot,
    () => false,
  );
  const toggleRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  const accountLink = hasSession
    ? { label: "Dashboard", href: "/dashboard" }
    : { label: "Sign in", href: "/login" };

  return (
    <header className="landing-header lp-header sticky top-0 z-50">
      <div className="lp-container lp-header-inner">
        <Link
          href={siteContent.links.home}
          aria-label={`${siteContent.brand.name} home`}
          className="lp-brand"
          onClick={closeMenu}
        >
          <Image
            src="/effecomlogo.jpeg"
            alt=""
            width={48}
            height={48}
            priority
            className="lp-brand-image"
          />
          <span className="lp-brand-text">
            <span className="lp-brand-name">{siteContent.brand.name}</span>
            <span className="lp-brand-tagline">{siteContent.brand.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="lp-nav">
          <Link
            href="/"
            className="lp-nav-link"
            aria-current={pathname === "/" ? "page" : undefined}
          >
            Home
          </Link>
          <details
            className="lp-products"
            data-active={pathname.startsWith("/products/") || undefined}
          >
            <summary className="lp-nav-link">
              Products
              <ChevronDown aria-hidden="true" className="size-4" />
            </summary>
            <div className="lp-products-popover">
              {siteContent.tools.map((tool) => (
                <Link
                  href={`/products/${tool.slug}`}
                  key={tool.slug}
                  className="lp-products-link"
                  aria-current={pathname === `/products/${tool.slug}` ? "page" : undefined}
                >
                  <span>{tool.title}</span>
                  <span>{tool.headline}</span>
                </Link>
              ))}
            </div>
          </details>
          <Link
            href={localHref("#about", pathname)}
            className="lp-nav-link"
            aria-current={pathname === "/#about" ? "page" : undefined}
          >
            About
          </Link>
          <Link
            href={accountLink.href}
            className="lp-nav-link"
            aria-current={pathname === accountLink.href ? "page" : undefined}
          >
            {accountLink.label}
          </Link>
        </nav>

        <Link
          className="lp-btn lp-btn-primary lp-btn-sm lp-header-cta"
          href={localHref("#tools", pathname)}
        >
          Try EFFECOM
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="lp-menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
        className="lp-mobile-nav"
      >
        <Link href="/" onClick={closeMenu} aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
        <a href={localHref("#tools", pathname)} onClick={closeMenu}>Products</a>
        <div className="lp-mobile-products">
          {siteContent.tools.map((tool) => (
            <Link
              href={`/products/${tool.slug}`}
              key={tool.slug}
              onClick={closeMenu}
              aria-current={pathname === `/products/${tool.slug}` ? "page" : undefined}
            >
              {tool.title}
            </Link>
          ))}
        </div>
        <a href={localHref("#about", pathname)} onClick={closeMenu}>About</a>
        <Link
          href={accountLink.href}
          onClick={closeMenu}
          aria-current={pathname === accountLink.href ? "page" : undefined}
        >
          {accountLink.label}
        </Link>
        <Link
          className="lp-btn lp-btn-primary lp-mobile-cta"
          href={localHref("#tools", pathname)}
          onClick={closeMenu}
        >
          Try EFFECOM
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </nav>
    </header>
  );
}
