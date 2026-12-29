import {
  SiSpringboot,
  SiOpenjdk,
  SiPostgresql,
  SiFlyway,
  SiJsonwebtokens,
  SiAmazonwebservices,
  SiReact,
  SiTypescript,
  SiTailwindcss,
  SiElectron,
  SiDotnet,
  SiNodedotjs,
  SiJavascript,
  SiBootstrap,
  SiHtml5,
  SiEclipseide,
} from "react-icons/si";
import { DiMsqlServer } from "react-icons/di";
import { FaPlug, FaBolt, FaLayerGroup, FaCode } from "react-icons/fa6";

/**
 * Resolve a tech stack label into a Shields.io `for-the-badge` configuration:
 * { label, value?, bg, text, Icon }
 */
function resolveBadge(tech) {
  const raw = tech.trim();
  const norm = raw.toLowerCase();

  if (norm.includes("spring boot")) {
    const version = raw.replace(/spring boot/i, "").trim();
    return {
      label: "SPRING BOOT",
      value: version || null,
      bg: "#6DB33F",
      text: "#ffffff",
      Icon: SiSpringboot,
    };
  }
  if (norm.includes("java") && !norm.includes("javascript")) {
    const version = raw.replace(/java/i, "").trim();
    return {
      label: "JAVA",
      value: version || null,
      bg: "#ED8B00",
      text: "#ffffff",
      Icon: SiOpenjdk,
    };
  }
  if (norm.includes("postgres")) {
    return {
      label: "POSTGRESQL",
      value: null,
      bg: "#336791",
      text: "#ffffff",
      Icon: SiPostgresql,
    };
  }
  if (norm.includes("flyway")) {
    return {
      label: "FLYWAY",
      value: null,
      bg: "#CC0200",
      text: "#ffffff",
      Icon: SiFlyway,
    };
  }
  if (norm.includes("websocket")) {
    return {
      label: "WEBSOCKET",
      value: null,
      bg: "#7C3AED",
      text: "#ffffff",
      Icon: FaPlug,
    };
  }
  if (norm.includes("jwt")) {
    return {
      label: "JWT",
      value: null,
      bg: "#111111",
      text: "#ffffff",
      Icon: SiJsonwebtokens,
    };
  }
  if (norm.includes("aws")) {
    const detail = raw.replace(/aws/i, "").trim();
    return {
      label: "AWS",
      value: detail || null,
      bg: "#FF9900",
      text: "#111111",
      Icon: SiAmazonwebservices,
    };
  }
  if (norm.includes("react")) {
    const version = raw.replace(/react/i, "").trim();
    return {
      label: "REACT",
      value: version || null,
      bg: "#61DAFB",
      text: "#0f172a",
      Icon: SiReact,
    };
  }
  if (norm.includes("typescript") || norm === "ts") {
    return {
      label: "TYPESCRIPT",
      value: null,
      bg: "#3178C6",
      text: "#ffffff",
      Icon: SiTypescript,
    };
  }
  if (norm.includes("tailwind")) {
    const version = raw.replace(/tailwindcss|tailwind/i, "").trim();
    return {
      label: "TAILWINDCSS",
      value: version || null,
      bg: "#06B6D4",
      text: "#0f172a",
      Icon: SiTailwindcss,
    };
  }
  if (norm.includes("electron")) {
    const version = raw.replace(/electron/i, "").trim();
    return {
      label: "ELECTRON",
      value: version || null,
      bg: "#47848F",
      text: "#ffffff",
      Icon: SiElectron,
    };
  }
  if (norm.includes("asp.net") || norm === ".net") {
    return {
      label: "ASP.NET CORE",
      value: null,
      bg: "#512BD4",
      text: "#ffffff",
      Icon: SiDotnet,
    };
  }
  if (norm.includes("entity framework") || norm === "ef core") {
    return {
      label: "EF CORE",
      value: null,
      bg: "#7B3FE4",
      text: "#ffffff",
      Icon: FaLayerGroup,
    };
  }
  if (norm.includes("sql server")) {
    return {
      label: "SQL SERVER",
      value: null,
      bg: "#CC2927",
      text: "#ffffff",
      Icon: DiMsqlServer,
    };
  }
  if (norm.includes("signalr")) {
    return {
      label: "SIGNALR",
      value: null,
      bg: "#2563EB",
      text: "#ffffff",
      Icon: FaBolt,
    };
  }
  if (norm.includes("bootstrap")) {
    const version = raw.replace(/bootstrap/i, "").trim();
    return {
      label: "BOOTSTRAP",
      value: version || null,
      bg: "#7952B3",
      text: "#ffffff",
      Icon: SiBootstrap,
    };
  }
  if (norm.includes("node")) {
    return {
      label: "NODE.JS",
      value: null,
      bg: "#339933",
      text: "#ffffff",
      Icon: SiNodedotjs,
    };
  }
  if (norm.includes("javascript") || norm === "js") {
    return {
      label: "JAVASCRIPT",
      value: null,
      bg: "#F7DF1E",
      text: "#111111",
      Icon: SiJavascript,
    };
  }
  if (norm.includes("theia")) {
    return {
      label: "ECLIPSE THEIA",
      value: null,
      bg: "#F7941E",
      text: "#111111",
      Icon: SiEclipseide,
    };
  }
  if (norm.includes("html")) {
    return {
      label: "HTML5",
      value: null,
      bg: "#E34F26",
      text: "#ffffff",
      Icon: SiHtml5,
    };
  }

  return {
    label: raw.toUpperCase(),
    value: null,
    bg: "#374151",
    text: "#ffffff",
    Icon: FaCode,
  };
}

/**
 * GitHub README / Shields.io `for-the-badge` style badge rendered purely with local SVGs.
 */
const TechBadge = ({ tech, size = "md" }) => {
  const { label, value, bg, text, Icon } = resolveBadge(tech);
  const isSm = size === "sm";

  return (
    <span
      className={`inline-flex items-stretch overflow-hidden rounded-none select-none font-mono tracking-wider uppercase leading-none ${
        isSm ? "h-[22px] text-[9px]" : "h-[28px] text-[10.5px]"
      }`}
      title={tech}
    >
      {/* Left segment: dark gray with crisp logo icon (and label if split with version/value) */}
      <span
        className={`inline-flex items-center justify-center bg-[#555555] text-white ${
          isSm ? "px-1.5 gap-1" : "px-2.5 gap-1.5"
        }`}
      >
        <Icon className={isSm ? "w-2.5 h-2.5 shrink-0" : "w-3.5 h-3.5 shrink-0"} />
        {value && <span className="font-medium tracking-widest">{label}</span>}
      </span>

      {/* Right segment: brand accent color with version or tech name */}
      <span
        className={`inline-flex items-center justify-center font-bold tracking-widest ${
          isSm ? "px-1.5" : "px-2.5"
        }`}
        style={{ backgroundColor: bg, color: text }}
      >
        {value || label}
      </span>
    </span>
  );
};

export default TechBadge;
