import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  Link,
} from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import gsap from "gsap";
import { AppProvider, useApp } from "./context/AppContext";
import HomeTabbedLayout from "./components/HomeTabbedLayout";
import Rookwork from "./projects/Rookwork";
import ZeinTeamPlanner from "./projects/ZeinTeamPlanner";
import ZeinIDE from "./projects/ZeinIDE";
import HutechIDE from "./projects/HutechIDE";
import { BiArrowBack } from "react-icons/bi";
import { BsSnow } from "react-icons/bs";
import SnowfallOverlay from "./components/winter/SnowfallOverlay";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function SubPageHeader() {
  const { language, toggleLanguage, isDark, toggleTheme, snowEnabled, toggleSnow } = useApp();
  return (
    <header className="sticky top-0 left-0 right-0 h-16 bg-[var(--bg-header)] backdrop-blur-md z-50 border-b border-[var(--border-primary)] transition-all duration-300">
      <div className="max-w-5xl mx-auto w-full h-full flex items-center justify-between px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <BiArrowBack size={18} />
          <span>
            {language === "en" ? "Back to Portfolio" : "Quay lại Portfolio"}
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {/* Snow Toggle — transparent background matching Home */}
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
                ? "text-[var(--text-primary)] hover:opacity-75"
                : "text-[var(--text-muted)] opacity-50 hover:opacity-100"
            }`}
          >
            <BsSnow size={15} />
          </button>

          {/* Circular Dark/Light Button — glows warm yellow in Dark mode */}
          <button
            type="button"
            aria-pressed={isDark}
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`h-5 w-5 rounded-full border-0 cursor-pointer transition-all duration-300 hover:scale-110 ${
              isDark
                ? "bg-[#ffd166] shadow-[0_0_12px_3px_rgba(255,209,102,0.85)]"
                : "bg-neutral-800/80 hover:bg-neutral-900"
            }`}
          />

          <button
            onClick={toggleLanguage}
            className="text-xs font-bold font-mono px-2.5 py-1 rounded-none text-[var(--text-primary)] hover:opacity-75 cursor-pointer bg-transparent border-0"
          >
            {language === "en" ? "VI" : "EN"}
          </button>
        </div>
      </div>
    </header>
  );
}

function AppContent() {
  const { isDark, snowEnabled } = useApp();
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [activeTab, setActiveTab] = useState("home");
  const curtainRef = useRef(null);
  const lamp1Ref = useRef(null);
  const lamp2Ref = useRef(null);
  const isFirstRender = useRef(true);

  // Sync tab state from URL hash on load/hashchange based on displayLocation
  useEffect(() => {
    const hash = displayLocation.hash.replace("#", "");
    if (["home", "projects", "blog", "contact"].includes(hash)) {
      setActiveTab(hash);
    } else if (hash === "about" || hash === "aboutme") {
      setActiveTab("home");
    } else if (displayLocation.pathname === "/" || displayLocation.pathname === "/home") {
      if (!hash) {
        setActiveTab("home");
      }
    }
  }, [displayLocation]);

  const getRouteIndex = (path) => {
    if (path === "/" || path === "/home") return 0;
    if (path.includes("rookwork")) return 1;
    if (path.includes("zein-teamplanner")) return 2;
    if (path.includes("zein-ide")) return 3;
    if (path.includes("hutech-ide")) return 4;
    return 1;
  };

  // Synchronized GSAP Black Screen Curtain Wipe: changes DOM only when screen is 100% covered
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (location.pathname !== displayLocation.pathname) {
      const prevIdx = getRouteIndex(displayLocation.pathname);
      const currIdx = getRouteIndex(location.pathname);
      // Direction: 1 = forward (wipe in from right), -1 = backward (wipe in from left)
      const direction = currIdx >= prevIdx ? 1 : -1;

      if (curtainRef.current) {
        gsap.killTweensOf(curtainRef.current);
        const tl = gsap.timeline();

        // Step 1: Black curtain slides in and fully covers the old page
        tl.fromTo(
          curtainRef.current,
          {
            x: direction === 1 ? "100%" : "-100%",
            display: "block",
          },
          {
            x: "0%",
            duration: 0.32,
            ease: "power2.inOut",
            onComplete: () => {
              // Switch the rendered page and reset scroll ONLY when viewport is 100% black
              setDisplayLocation(location);
              window.scrollTo(0, 0);
            },
          }
        )
        // Step 2: Black curtain sweeps away to reveal the new page smoothly
        .to(curtainRef.current, {
          x: direction === 1 ? "-100%" : "100%",
          duration: 0.32,
          ease: "power2.inOut",
          delay: 0.04,
          onComplete: () => {
            gsap.set(curtainRef.current, { display: "none" });
          },
        });
      } else {
        setDisplayLocation(location);
        window.scrollTo(0, 0);
      }
    }
  }, [location, displayLocation.pathname]);

  const isSubPage = displayLocation.pathname !== "/" && displayLocation.pathname !== "/home";

  return (
    <>
      <ScrollToTop />
      {/* Global Full-screen Parallax Snowfall (synced across Home & all Project detail pages) */}
      <SnowfallOverlay
        enabled={snowEnabled}
        isDark={isDark}
        lampRefs={isSubPage ? [] : [lamp1Ref, lamp2Ref]}
      />

      {/* Dynamic Background Radial Gradients */}
      <div
        className="fixed -z-10 min-h-screen w-full transition-colors duration-500"
        style={{
          backgroundColor: "var(--bg-primary)",
          backgroundImage: "var(--bg-radial)",
        }}
      ></div>

      {/* Fullscreen Black Curtain Overlay for GSAP Page Transition */}
      <div
        ref={curtainRef}
        className="fixed inset-0 bg-black z-[99999] pointer-events-none hidden"
      />

      {/* Subpage Sticky Header */}
      {isSubPage && <SubPageHeader />}

      {/* Main Content Area */}
      <div className="w-full min-h-screen flex flex-col justify-between overflow-x-hidden">
        <div className="w-full flex-1 flex flex-col">
          <Routes location={displayLocation}>
            <Route
              path="/"
              element={
                <HomeTabbedLayout
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  lamp1Ref={lamp1Ref}
                  lamp2Ref={lamp2Ref}
                />
              }
            />
            <Route
              path="/home"
              element={
                <HomeTabbedLayout
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  lamp1Ref={lamp1Ref}
                  lamp2Ref={lamp2Ref}
                />
              }
            />

            {/* Projects Detail Pages */}
            <Route path="/home/rookwork" element={<Rookwork />} />
            <Route path="/home/zein-teamplanner" element={<ZeinTeamPlanner />} />
            <Route path="/home/zein-ide" element={<ZeinIDE />} />
            <Route path="/home/hutech-ide" element={<HutechIDE />} />
          </Routes>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </Router>
  );
}

export default App;