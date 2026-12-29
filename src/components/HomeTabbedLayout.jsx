import { useEffect } from "react";
import { useApp } from "../context/AppContext";
import { useAutoAnimate } from "@formkit/auto-animate/react";
import { PiBuildingsFill } from "react-icons/pi";
import { updateSEO } from "../utils/seo";

import Intro from "./Intro";
import Projects from "./Projects";
import Blog from "./Blog";
import Contact from "./Contact";

import avatarIntro from "../assets/avt.jpg";
import portfolioBanner from "../assets/background.jpg";

function HomeTabbedLayout({ activeTab, setActiveTab }) {
  const { language, toggleLanguage, t } = useApp();
  const [parent] = useAutoAnimate();
  const [navParent] = useAutoAnimate();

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
        title: "Trần Trọng Tấn | Software Engineer & Backend Developer",
        description:
          language === "vi"
            ? "Portfolio của Trần Trọng Tấn (tanas2k4) — Sinh viên năm cuối Kỹ thuật Phần mềm tại HUTECH, sáng lập Kairo và đồng sáng lập Rookwork, chuyên backend .NET và Spring Boot."
            : "Portfolio of Trần Trọng Tấn (tanas2k4) — Final-year Software Engineering student at HUTECH University, creator of Kairo and co-creator of Rookwork, specializing in backend development with .NET and Spring Boot.",
      },
      projects: {
        title:
          language === "vi"
            ? "Dự án | Trần Trọng Tấn"
            : "Projects | Trần Trọng Tấn",
        description:
          language === "vi"
            ? "Các dự án tiêu biểu của Trần Trọng Tấn: PicSocial API, Zein Team Planner, Zein IDE và HUTECH IDE."
            : "Featured projects by Trần Trọng Tấn: PicSocial API, Zein Team Planner, Zein IDE, and HUTECH IDE.",
      },
      blog: {
        title: "Blog | Trần Trọng Tấn",
        description:
          language === "vi"
            ? "Bài viết kỹ thuật và chia sẻ về lập trình backend, .NET, Spring Boot và Linux của Trần Trọng Tấn."
            : "Technical articles and notes on backend development, .NET, Spring Boot, and Linux by Trần Trọng Tấn.",
      },
      contact: {
        title:
          language === "vi"
            ? "Liên hệ | Trần Trọng Tấn"
            : "Contact | Trần Trọng Tấn",
        description:
          language === "vi"
            ? "Liên hệ với Trần Trọng Tấn (tanas2k4) qua email, điện thoại hoặc biểu mẫu trực tuyến."
            : "Get in touch with Trần Trọng Tấn (tanas2k4) via email, phone, or the contact form.",
      },
    };
    const meta = metaByTab[activeTab] || metaByTab.home;
    updateSEO({ ...meta, path: "/", lang: language });
  }, [activeTab, language]);

  return (
    <div className="w-full bg-[#f6f4ee] min-h-screen flex flex-col transition-all duration-300">
      {/* Full-width Banner Image spanning 100% of viewport */}
      <div className="w-full h-52 relative overflow-hidden">
        <img
          src={portfolioBanner}
          alt="Trần Trọng Tấn portfolio banner"
          className="w-full h-full object-cover select-none"
        />
        {/* Floating Language Toggle */}
        <button
          onClick={toggleLanguage}
          aria-label={language === "en" ? "Switch language to Vietnamese" : "Chuyển sang tiếng Anh"}
          className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-none bg-white/20 backdrop-blur-md border border-white/30 text-xs font-semibold text-white hover:bg-white/35 transition-all cursor-pointer font-mono"
        >
          {language === "en" ? "VI" : "EN"}
        </button>
      </div>

      {/* Centered Content Wrapper (Cozy centering like the image) */}
      <div className="w-full max-w-4xl mx-auto px-6 md:px-8 flex-1 flex flex-col">
        {/* Header section with Avatar, Name, Title, and Navigation Tabs */}
        <header className="w-full relative pb-6 border-b border-neutral-300/60 bg-[#f6f4ee]">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pt-2">
            <div>
              <div className="flex items-end gap-4">
                <div className="-mt-14 relative z-10 flex-shrink-0 flex flex-col items-center gap-1">
                  <img
                    src={avatarIntro}
                    alt="Trần Trọng Tấn - Software Engineer"
                    width={112}
                    height={112}
                    className="w-28 h-28 rounded-none object-cover border border-gray-500 bg-white select-none"
                  />
                </div>
                <div className="b-1">
                  <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight leading-tight">
                    {t.myname}
                  </h1>
                  <p className="text-sm text-neutral-500 font-medium tracking-wide font-mono mt-0.5">
                    {language === "en" ? "Software Engineer" : "Kỹ sư Phần mềm"}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <PiBuildingsFill className="text-gray-400" />
                    <a
                      href="https://www.github.com/warmdrobe"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[13px] text-emerald-600 font-medium transition-colors hover:underline"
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
                  className={`px-2 mx-2  py-1 text-sm font-light tracking-wider transition-all cursor-pointer select-none relative ${
                    activeTab === tab.key
                      ? "text-black"
                      : "text-neutral-400 hover:text-black"
                  }`}
                >
                  <span className="relative z-10 mb-1.5 block">
                    {tab.label}
                  </span>
                  {activeTab === tab.key && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-neutral-900" />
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
    </div>
  );
}

export default HomeTabbedLayout;
