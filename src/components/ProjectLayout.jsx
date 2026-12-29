import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { BiChevronLeft, BiChevronRight, BiLinkExternal } from "react-icons/bi";
import { BsGithub } from "react-icons/bs";
import { useApp } from "../context/AppContext";
import { updateSEO } from "../utils/seo";
import { getFontFamily, pickLang } from "../utils/i18n";
import Button from "./ui/Button";
import TechBadge from "./ui/TechBadge";

const ProjectLayout = ({
  title,
  subtitle,
  description,
  technologies = [],
  images = [],
  features = [],
  summaryText,
  videoEmbedUrl,
  statusNote,
  demoLink,
  sourceLink,
  footerNav,
}) => {
  const [activeSection, setActiveSection] = useState("overview");
  const { language, t } = useApp();
  const { pathname } = useLocation();
  const [parent] = useAutoAnimate();

  useEffect(() => {
    const metaDesc =
      typeof description === "string"
        ? description
        : typeof subtitle === "string"
          ? subtitle
          : `${title} project by Trần Trọng Tấn`;
    updateSEO({
      title: `${title} | Trần Trọng Tấn`,
      description: metaDesc,
      path: pathname,
      lang: language,
    });
  }, [title, subtitle, description, pathname, language]);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 100;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setActiveSection(sectionId);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["overview", "tech-stack", "key-features", "demo", "screenshots"];
      const scrollPosition = window.scrollY + 150;

      for (const sectionId of sections) {
        const element = document.getElementById(sectionId);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "overview", label: t.overview || "Overview" },
    { id: "tech-stack", label: t.techStack || "Tech Stack" },
    ...(features.length > 0 ? [{ id: "key-features", label: t.keyFeatures || "Key Features" }] : []),
    ...(videoEmbedUrl ? [{ id: "demo", label: "Demo" }] : []),
    ...(images.length > 0
      ? [
          {
            id: "screenshots",
            label: pickLang(language, {
              en: "Screenshots",
              vi: "Hình ảnh",
              ja: "スクリーンショット",
            }),
          },
        ]
      : []),
  ];

  return (
    <div
      className="min-h-screen w-full theme-surface"
      style={{ fontFamily: getFontFamily(language) }}
    >
      <main className="w-full max-w-4xl mx-auto px-6 md:px-8 py-8 md:py-12" ref={parent}>
        {/* Project Header */}
        <div className="pb-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm sm:text-base text-[var(--text-muted)] font-normal leading-relaxed mt-2 max-w-2xl">
                  {subtitle}
                </p>
              )}
            </div>

            {/* Action Buttons with Black Background & Ripple Effect */}
            {((demoLink && demoLink !== "#") || (sourceLink && sourceLink !== "#")) && (
              <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
                {demoLink && demoLink !== "#" && (
                  <Button
                    href={demoLink}
                    target="_blank"
                    rel="noreferrer"
                    variant="primary"
                    size="sm"
                  >
                    <BiLinkExternal size={14} />
                    <span>{t.tryLiveDemo || "Live Demo"}</span>
                  </Button>
                )}
                {sourceLink && sourceLink !== "#" && (
                  <Button
                    href={sourceLink}
                    target="_blank"
                    rel="noreferrer"
                    variant="primary"
                    size="sm"
                  >
                    <BsGithub size={14} />
                    <span>{t.viewSourceCode || "Source Code"}</span>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs with Subtle Underline Border */}
        <div className="mb-10 border-b border-[var(--border-subtle)]">
          <nav className="flex gap-4 sm:gap-6 overflow-x-auto no-scrollbar pb-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`px-2 py-1 text-xs md:text-sm font-medium tracking-wide transition-all cursor-pointer select-none relative border-none bg-transparent ${
                  activeSection === item.id
                    ? "text-[var(--text-primary)] font-semibold"
                    : "text-[var(--text-muted)] font-normal hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
                {activeSection === item.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--text-primary)]" />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Section */}
        <section id="overview" className="mb-12 scroll-mt-28">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-xs font-mono text-[var(--text-muted)] font-semibold">
              {pickLang(language, {
                en: "01 / Overview",
                vi: "01 / Tổng quan",
                ja: "01 / 概要",
              })}
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>

          {/* Overall Summary with Elegant Left Border Accent */}
          {summaryText && (
            <div className="mt-6 pl-4 border-l-2 border-[var(--text-primary)] py-1 bg-[var(--bg-card-soft)] border border-[var(--border-subtle)] p-4">
              <h3 className="text-xs font-mono font-semibold text-[var(--text-primary)] mb-1.5">
                {t.overallSummary || "Overall Summary"}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                {summaryText}
              </p>
            </div>
          )}
        </section>

        {/* Tech Stack Section */}
        {technologies.length > 0 && (
          <section id="tech-stack" className="mb-12 scroll-mt-28">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xs font-mono text-[var(--text-muted)] font-semibold">
                {pickLang(language, {
                  en: "02 / Tech Stack",
                  vi: "02 / Công nghệ",
                  ja: "02 / 技術スタック",
                })}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {technologies.map((tech) => (
                <TechBadge key={tech} tech={tech} size="md" />
              ))}
            </div>
          </section>
        )}

        {/* Key Features Section with Subtle Left Accent & Item Dividers */}
        {features.length > 0 && (
          <section id="key-features" className="mb-12 scroll-mt-28">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xs font-mono text-[var(--text-muted)] font-semibold">
                {pickLang(language, {
                  en: "03 / Key Features",
                  vi: "03 / Tính năng chính",
                  ja: "03 / 主な機能",
                })}
              </h2>
            </div>
            <div className="border-l border-[var(--border-primary)] pl-4 sm:pl-5 space-y-1">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3.5 py-2.5 border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--bg-card-soft)] transition-colors"
                >
                  <span className="font-mono text-xs font-bold text-[var(--text-muted)] mt-0.5 w-5 flex-shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Demo Video Embed Section */}
        {videoEmbedUrl && (
          <section id="demo" className="mb-12 scroll-mt-28">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xs font-mono text-[var(--text-muted)] font-semibold">
                04 / Demo
              </h2>
            </div>
            <div className="w-full aspect-video overflow-hidden border border-[var(--border-primary)] bg-black">
              <iframe
                src={videoEmbedUrl}
                title={`${title} Demo Video`}
                className="w-full h-full border-0"
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
                loading="lazy"
              />
            </div>
            {statusNote && (
              <p className="mt-3 text-xs sm:text-sm font-mono text-[var(--text-muted)] border-l-2 border-amber-500/80 pl-3 py-1 bg-[var(--bg-card-soft)]">
                {statusNote}
              </p>
            )}
          </section>
        )}

        {/* Screenshots / Images Section with Clean Subtle Image Frame Border */}
        {images.length > 0 && (
          <section id="screenshots" className="mb-12 scroll-mt-28">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-xs font-mono text-[var(--text-muted)] font-semibold">
                {`${videoEmbedUrl ? "05" : "04"} / ${pickLang(language, {
                  en: "Screenshots",
                  vi: "Hình ảnh",
                  ja: "スクリーンショット",
                })}`}
              </h2>
            </div>
            <div className="space-y-6">
              {images.map((img, idx) => (
                <div key={idx} className="group">
                  <div className="overflow-hidden border border-[var(--border-primary)] p-1 bg-[var(--bg-card-soft)]">
                    <img
                      src={img.src}
                      alt={img.alt || `${title} screenshot`}
                      loading="lazy"
                      className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.01]"
                    />
                  </div>
                  {img.alt && (
                    <p className="text-[11px] font-mono text-[var(--text-muted)] mt-2 text-center sm:text-left">
                      {img.alt}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer Navigation between Projects */}
        {footerNav && (footerNav.left || footerNav.right) && (
          <div className="border-t border-[var(--border-primary)] pt-8 mt-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            {footerNav.left ? (
              <Button
                href={footerNav.left.to}
                variant="primary"
                size="sm"
                className="gap-2 px-4 py-2.5 self-start"
              >
                <BiChevronLeft size={18} />
                <span>{footerNav.left.label}</span>
              </Button>
            ) : (
              <div className="hidden sm:block flex-1" />
            )}

            {footerNav.right ? (
              <Button
                href={footerNav.right.to}
                variant="primary"
                size="sm"
                className="gap-2 px-4 py-2.5 self-end sm:ml-auto"
              >
                <span>{footerNav.right.label}</span>
                <BiChevronRight size={18} />
              </Button>
            ) : (
              <div className="hidden sm:block flex-1" />
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProjectLayout;
