import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Captions,
  Check,
  Languages,
  Volume2,
} from "lucide-react";
import { siteContent } from "@/lib/site-content";

const toolIcons = {
  volume: Volume2,
  audio: AudioLines,
  languages: Languages,
  captions: Captions,
};

function ToolIcon({ icon }: { icon: keyof typeof toolIcons }) {
  const Icon = toolIcons[icon];
  return <Icon aria-hidden="true" className="size-5" />;
}

function toolWorkspaceHref(slug: string): string {
  if (slug === "video-captions" || slug === "captions") return "/captions";
  return `/tools/${slug}`;
}

/* Heights (%) for the decorative waveform in the hero preview. */
const previewWave = [28, 52, 38, 72, 48, 90, 58, 34, 68, 44, 82, 40, 56, 30, 64, 36];

function HeroPreview() {
  return (
    <div className="lp-preview" aria-hidden="true">
      <div className="lp-preview-window">
        <div className="lp-preview-bar">
          <span className="lp-preview-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="lp-preview-title">Translation</span>
        </div>
        <div className="lp-preview-body">
          <div className="lp-preview-field">
            <span className="lp-preview-label">English</span>
            <p>Hello, welcome. How can we help you today?</p>
          </div>
          <span className="lp-preview-swap">
            <Languages className="size-4" />
          </span>
          <div className="lp-preview-field lp-preview-field-result">
            <span className="lp-preview-label">Swahili</span>
            <p>Habari, karibu. Tunawezaje kukusaidia leo?</p>
          </div>
          <div className="lp-preview-player">
            <span className="lp-preview-play">
              <Volume2 className="size-4" />
            </span>
            <span className="lp-preview-wave">
              {previewWave.map((height, index) => (
                <i key={index} style={{ height: `${height}%` }} />
              ))}
            </span>
            <span className="lp-preview-time">0:04</span>
          </div>
        </div>
      </div>
      <div className="lp-preview-foot">
        <span className="lp-preview-chip">
          <Captions className="size-4" />
          Captions on
        </span>
        <span className="lp-preview-note">Illustrative preview</span>
      </div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="lp-hero lp-anchor section-anchor" id="home">
      <div className="lp-container lp-hero-inner">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow">
            <span aria-hidden="true" />
            {siteContent.hero.eyebrow}
          </p>
          <h1>{siteContent.hero.title}</h1>
          <p className="lp-hero-description">{siteContent.hero.description}</p>
          <div className="lp-hero-actions">
            <Link href="#tools" className="lp-btn lp-btn-primary">
              {siteContent.hero.primaryAction}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href="#about" className="lp-btn lp-btn-secondary">
              {siteContent.hero.secondaryAction}
            </Link>
          </div>
          <p className="lp-hero-note">
            <Check aria-hidden="true" className="size-4" />
            {siteContent.hero.note}
          </p>
        </div>
        <HeroPreview />
      </div>
    </section>
  );
}

export function FeatureSection() {
  return (
    <section id="tools" className="lp-section lp-tools lp-anchor section-anchor">
      <div className="lp-container">
        <div className="lp-section-heading">
          <div>
            <p className="lp-kicker">The tools</p>
            <h2>Everything you need to communicate more accessibly.</h2>
          </div>
          <p>Four simple tools. One more accessible way to communicate.</p>
        </div>
        <div className="lp-card-grid">
          {siteContent.tools.map((tool) => {
            const availableToTry =
              tool.slug === "text-to-speech" ||
              tool.slug === "speech-to-text" ||
              tool.slug === "translation";
            return (
              <article className="lp-card" key={tool.slug}>
                <div className="lp-card-top">
                  <span className="lp-card-icon">
                    <ToolIcon icon={tool.icon} />
                  </span>
                  <span
                    className={`lp-status ${
                      availableToTry ? "lp-status-open" : "lp-status-locked"
                    }`}
                  >
                    {availableToTry ? "Available to try" : "Sign in required"}
                  </span>
                </div>
                <p className="lp-card-label">{tool.title}</p>
                <h3>{tool.headline}</h3>
                <p className="lp-card-description">{tool.description}</p>
                <Link
                  href={toolWorkspaceHref(tool.slug)}
                  className="lp-card-link"
                >
                  {tool.action}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </article>
            );
          })}
        </div>
        <p className="lp-tools-note">
          Speech-to-text, translation, and text-to-speech are ready to try
          without an account. Video captions require a signed-in account.
        </p>
      </div>
    </section>
  );
}

export function AccessibilitySection() {
  return (
    <section id="about" className="lp-section lp-about lp-anchor section-anchor">
      <div className="lp-container lp-about-inner">
        <div>
          <p className="lp-kicker">A more inclusive conversation</p>
          <h2>Communication should be accessible to everyone.</h2>
        </div>
        <div className="lp-about-copy">
          <p>
            Whether you prefer listening to written information, need spoken
            words converted into text, communicate across languages, or need
            captions to follow a video, EFFECOM brings practical communication
            tools together in one accessible platform.
          </p>
          <p className="lp-about-signoff">{siteContent.brand.statement}</p>
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section id="account-access" className="lp-section lp-cta lp-anchor section-anchor">
      <div className="lp-container">
        <div className="lp-cta-panel">
          <div className="lp-cta-copy">
            <p className="lp-kicker">A clearer way forward</p>
            <h2>Better communication starts with understanding.</h2>
            <p>
              Explore EFFECOM and experience simpler, more accessible
              communication. Try speech-to-text, translation, and
              text-to-speech as a guest, or create an account to keep a private
              activity history.
            </p>
          </div>
          <div className="lp-cta-actions">
            <Link href="#tools" className="lp-btn lp-btn-light">
              Explore the tools
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link className="lp-cta-account-link" href="/register">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="landing-footer lp-footer">
      <div className="lp-container lp-footer-main">
        <div className="lp-footer-brand">
          <Link href="/" className="lp-brand" aria-label={`${siteContent.brand.name} home`}>
            <Image
              src="/effecomlogo.jpeg"
              alt=""
              width={44}
              height={44}
              className="lp-brand-image"
            />
            <span className="lp-brand-name">{siteContent.brand.name}</span>
          </Link>
          <p>{siteContent.brand.tagline}</p>
        </div>
        <nav aria-label="Footer navigation" className="lp-footer-nav">
          <div>
            <p className="lp-footer-heading">Explore</p>
            <Link href="/">Home</Link>
            <Link href="/#tools">Products</Link>
            <Link href="/#about">About</Link>
          </div>
          <div>
            <p className="lp-footer-heading">Account</p>
            <Link href="/login">Sign in</Link>
            <Link href="/register">Create account</Link>
          </div>
        </nav>
      </div>
      <div className="lp-container lp-footer-bottom">
        <span>© EFFECOM · Communication without barriers.</span>
        <Link href="/privacy">Privacy</Link>
      </div>
    </footer>
  );
}

export function ToolAvailabilityNotice({ tool }: { tool: (typeof siteContent.tools)[number] }) {
  return (
    <div className="landing-unavailable-notice" role="status">
      <span className="landing-tool-card-icon">
        <ToolIcon icon={tool.icon} />
      </span>
      <div>
        <p className="landing-tool-status">In development</p>
        <p>
          {tool.title} is not connected yet. For now, try translation and
          text-to-speech without an account.
        </p>
      </div>
    </div>
  );
}
