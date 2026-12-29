import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { PiBuildingsFill } from "react-icons/pi";
import { FiGift } from "react-icons/fi";
import { BsSnow } from "react-icons/bs";
import { BiTerminal } from "react-icons/bi";
import { updateSEO } from "../utils/seo";
import WinterLedgeStage from "./winter/WinterLedgeStage";
import { SantaHat } from "./winter/winterArt";
import InteractiveTerminal from "./InteractiveTerminal";
import LanguageMenu from "./ui/LanguageMenu";

import Intro from "./Intro";
import Projects from "./Projects";
import Blog from "./Blog";
import Contact from "./Contact";

import avatarIntro from "../assets/avt.jpg";
import portfolioBanner from "../assets/background.jpg";

function HomeTabbedLayout({ activeTab, setActiveTab, lamp1Ref, lamp2Ref }) {
  const { language, isDark, toggleTheme, snowEnabled, toggleSnow, t } = useApp();
  const [parent] = useAutoAnimate();
  const [navParent] = useAutoAnimate();
  const [summonCount, setSummonCount] = useState(0);
  const [terminalOpen, setTerminalOpen] = useState(false);

  // Global shortcut: Ctrl+` toggles Fedora terminal
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "`") {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navLinks = [
    { key: "home", label: t.home },
    { key: "blog", label: t.blog },
    { key: "contact", label: t.contact },
  ];

  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    window.history.pushState(null, "", `#${tabKey}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const metaByTab = {
      home: {
        title: "Trần Trọng Tấn | Software Engineering",
        description:
          language === "vi"
            ? "Portfolio của Trần Trọng Tấn (tanas2k4) — Kỹ sư phần mềm trẻ mới ra trường, sáng lập askly, đồng sáng lập Rookwork và cũng khá thích Linux."
            : language === "ja"
              ? "Trần Trọng Tấn（tanas2k4）のポートフォリオ — 新卒ソフトウェアエンジニア、askly 開発者・Rookwork 共同開発者。Linux も好きです。"
              : "Portfolio of Trần Trọng Tấn (tanas2k4) — Recent Software Engineering graduate, creator of askly and co-creator of Rookwork, and quite into Linux.",
      },
      projects: {
        title:
          language === "vi"
            ? "Dự án | Trần Trọng Tấn"
            : language === "ja"
              ? "プロジェクト | Trần Trọng Tấn"
              : "Projects | Trần Trọng Tấn",
        description:
          language === "vi"
            ? "Các dự án tiêu biểu của Trần Trọng Tấn: Rookwork, PicSocial API, Zein Team Planner, Zein IDE và HUTECH IDE."
            : language === "ja"
              ? "Trần Trọng Tấn の主要プロジェクト：Rookwork、PicSocial API、Zein Team Planner、Zein IDE、HUTECH IDE。"
              : "Featured projects by Trần Trọng Tấn: Rookwork, PicSocial API, Zein Team Planner, Zein IDE, and HUTECH IDE.",
      },
      blog: {
        title:
          language === "ja"
            ? "ブログ | Trần Trọng Tấn"
            : "Blog | Trần Trọng Tấn",
        description:
          language === "vi"
            ? "Bài viết kỹ thuật và chia sẻ về lập trình backend, .NET, Spring Boot và Linux của Trần Trọng Tấn."
            : language === "ja"
              ? "バックエンド開発、.NET、Spring Boot、Linux に関する技術記事。"
              : "Technical articles and notes on backend development, .NET, Spring Boot, and Linux by Trần Trọng Tấn.",
      },
      contact: {
        title:
          language === "vi"
            ? "Liên hệ | Trần Trọng Tấn"
            : language === "ja"
              ? "お問い合わせ | Trần Trọng Tấn"
              : "Contact | Trần Trọng Tấn",
        description:
          language === "vi"
            ? "Liên hệ với Trần Trọng Tấn (tanas2k4) qua email, điện thoại hoặc biểu mẫu trực tuyến."
            : language === "ja"
              ? "メール・電話・フォームから Trần Trọng Tấn（tanas2k4）へご連絡ください。"
              : "Get in touch with Trần Trọng Tấn (tanas2k4) via email, phone, or the contact form.",
      },
    };
    const meta = metaByTab[activeTab] || metaByTab.home;
    updateSEO({ ...meta, path: "/", lang: language });
  }, [activeTab, language]);

  return (
    <div className="w-full theme-surface min-h-screen flex flex-col">
      {/* Banner Wrapper (relative, overflow-hidden) */}
      <div className="w-full h-56 relative overflow-hidden">
        {/* Clipped inner banner background + winter ledge */}
        <div className="w-full h-full relative overflow-hidden">
          <img
            src={portfolioBanner}
            alt="Trần Trọng Tấn portfolio banner"
            className={`w-full h-full object-cover select-none transition-all duration-700 ${
              isDark ? "brightness-[0.38] saturate-[0.75]" : "brightness-100"
            }`}
          />
          {/* Night-sky gradient & subtle stars overlay in Dark mode */}
          <div
            className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
              isDark ? "opacity-100" : "opacity-0"
            }`}
            style={{
              background:
                "linear-gradient(180deg, rgba(10,16,30,0.82) 0%, rgba(16,26,48,0.55) 65%, rgba(14,19,29,0.75) 100%)",
            }}
            aria-hidden="true"
          >
            <div
              className="w-full h-full"
              style={{
                backgroundImage:
                  "radial-gradient(1.2px 1.2px at 12% 24%, #fff 80%, transparent), radial-gradient(1px 1px at 26% 18%, #fde68a 80%, transparent), radial-gradient(1.4px 1.4px at 42% 30%, #fff 80%, transparent), radial-gradient(1px 1px at 58% 15%, #e2e8f0 80%, transparent), radial-gradient(1.3px 1.3px at 73% 26%, #fff 80%, transparent), radial-gradient(1px 1px at 88% 20%, #fde68a 80%, transparent), radial-gradient(1px 1px at 34% 44%, #fff 70%, transparent), radial-gradient(1px 1px at 67% 40%, #cbd5e1 70%, transparent)",
                animation: "winter-banner-stars 4.5s ease-in-out infinite",
              }}
            />
          </div>

          {/* Interactive Winter Ledge (Tree, 2 Street Lamps, Gifts, Snowdrift, Matter.js, Santa!) */}
          <WinterLedgeStage
            isDark={isDark}
            snowEnabled={snowEnabled}
            lamp1Ref={lamp1Ref}
            lamp2Ref={lamp2Ref}
            summonCount={summonCount}
          />
        </div>

        {/* Top-left Controls: Gift (Call Santa) & Snow toggle — borderless */}
        <div className="absolute top-3.5 left-4 z-30 flex items-center gap-1.5">
          {/* Summon Santa Gift button */}
          <button
            type="button"
            onClick={() => setSummonCount((c) => c + 1)}
            title={language === "en" ? "Call Santa" : "Gọi ông già Noel"}
            aria-label={language === "en" ? "Call Santa" : "Gọi ông già Noel"}
            className="h-8 w-8 flex items-center justify-center rounded-none bg-black/25 backdrop-blur-sm border-0 text-white hover:bg-black/45 transition-all cursor-pointer"
          >
            <FiGift size={15} />
          </button>

          {/* Snow Toggle — transparent background */}
          <button
            type="button"
            onClick={toggleSnow}
            title={
              snowEnabled
                ? language === "en" ? "Pause snowfall" : "Tắt tuyết rơi"
                : language === "en" ? "Enable snowfall" : "Bật tuyết rơi"
            }
            aria-label={snowEnabled ? "Pause snowfall" : "Enable snowfall"}
            className={`h-8 w-8 flex items-center justify-center rounded-none bg-transparent border-0 transition-all cursor-pointer ${
              snowEnabled
                ? "text-white hover:opacity-80"
                : "text-white/40 hover:text-white"
            }`}
          >
            <BsSnow size={15} />
          </button>

          {/* Fedora Terminal button — opens big rounded modal (Ctrl+`) */}
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            title={language === "en" ? "Open Terminal (Ctrl+`)" : "Mở Terminal (Ctrl+`)"}
            aria-label="Open Terminal"
            className="h-8 w-8 flex items-center justify-center rounded-none bg-transparent border-0 text-white/90 hover:text-white hover:opacity-80 transition-all cursor-pointer"
          >
            <BiTerminal size={17} />
          </button>
        </div>

        {/* Top-right Controls: Circular Dark/Light Button (no icon) + Language Menu */}
        <div className="absolute top-3.5 right-4 z-30 flex items-center gap-2.5">
          {/* Circular Dark/Light Button — glows warm yellow in Dark mode */}
          <button
            type="button"
            aria-pressed={isDark}
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`h-6 w-6 rounded-full border-0 cursor-pointer transition-all duration-300 hover:scale-110 ${
              isDark
                ? "bg-[#ffd166] shadow-[0_0_12px_3px_rgba(255,209,102,0.85)]"
                : "bg-white/90 shadow-none hover:bg-white"
            }`}
          />

          {/* Language Menu (EN / VI / JA) */}
          <LanguageMenu tone="banner" />
        </div>
      </div>

      {/* Centered Content Wrapper (Cozy centering like the image) */}
      <div className="w-full max-w-4xl mx-auto px-6 md:px-8 flex-1 flex flex-col">
        {/* Header section with Avatar, Name, Title, and Navigation Tabs */}
        <header className="w-full relative pb-6 border-b border-[var(--border-primary)] bg-transparent transition-colors duration-300">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pt-2">
            <div>
              <div className="flex items-end gap-4">
                <div className="-mt-14 relative z-30 flex-shrink-0 flex flex-col items-center gap-1">
                  {/* Mirrored Santa Hat draped over top-left corner of avatar */}
                  <SantaHat
                    flipped
                    className="absolute -top-7 -left-6 w-[68px] h-[74px] z-40 -rotate-[14deg]"
                  />
                  <img
                    src={avatarIntro}
                    alt="Trần Trọng Tấn - Software Engineer"
                    width={112}
                    height={112}
                    className={`w-28 h-28 rounded-none object-cover border transition-colors duration-300 select-none ${
                      isDark ? "border-slate-500 bg-slate-900" : "border-gray-500 bg-white"
                    }`}
                  />
                </div>
                <div className="b-1">
                  <h1 className="text-2xl font-extrabold text-[var(--text-primary)] tracking-tight leading-tight">
                    {t.myname}
                  </h1>
                  <p className="text-sm text-[var(--text-muted)] font-medium tracking-wide font-mono mt-0.5">
                    {language === "vi"
                      ? "Kỹ sư Phần mềm"
                      : language === "ja"
                        ? "ソフトウェアエンジニア"
                        : "Software Engineer"}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <PiBuildingsFill className="text-[var(--text-muted)]" />
                    <a
                      href="https://www.github.com/warmdrobe"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[13px] text-emerald-500 font-medium transition-colors hover:underline"
                    >
                      @Warmdrobe
                    </a>
                  </div>
                </div>
              </div>
            </div>
            {/* Navigation Tabs with Underline Active Style */}
            <nav
              className="flex flex-wrap gap-2 no-scrollbar pb-1"
              ref={navParent}
            >
              {navLinks.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className={`px-2 mx-2 py-1 text-sm font-light tracking-wider transition-all cursor-pointer select-none relative ${
                    activeTab === tab.key
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span className="relative z-10 mb-1.5 block">
                    {tab.label}
                  </span>
                  {activeTab === tab.key && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--text-primary)]" />
                  )}
                </button>
              ))}
            </nav>
          </div>
        </header>

        {/* Active Component Render Area */}
        <main className="py-3 flex-1 bg-transparent" ref={parent}>
          {activeTab === "home" && (
            <div className="space-y-2">
              <Intro setActiveTab={setActiveTab} />
            </div>
          )}
          {activeTab === "projects" && <Projects />}
          {activeTab === "blog" && <Blog />}
          {activeTab === "contact" && <Contact />}
        </main>
      </div>

      {/* Large rounded Fedora Terminal Modal with Oh My Posh themes */}
      <InteractiveTerminal
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        onSummonSanta={() => setSummonCount((c) => c + 1)}
      />
    </div>
  );
}

export default HomeTabbedLayout;
