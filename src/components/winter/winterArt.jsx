import React from "react";

const FAIRY_LIGHTS = [
  { x: 60, y: 47, color: "#ffd166", delay: "0s" },
  { x: 47, y: 58, color: "#ff6b6b", delay: "0.4s" },
  { x: 72, y: 56, color: "#ffe699", delay: "0.8s" },
  { x: 56, y: 69, color: "#7bdff2", delay: "1.1s" },
  { x: 39, y: 78, color: "#ffd166", delay: "0.3s" },
  { x: 69, y: 79, color: "#ff6b6b", delay: "1.5s" },
  { x: 83, y: 80, color: "#ffe699", delay: "0.6s" },
  { x: 48, y: 92, color: "#ffe699", delay: "1.2s" },
  { x: 63, y: 95, color: "#ff8c42", delay: "0.2s" },
  { x: 33, y: 103, color: "#7bdff2", delay: "0.9s" },
  { x: 78, y: 104, color: "#ffd166", delay: "1.7s" },
  { x: 91, y: 107, color: "#ff6b6b", delay: "0.5s" },
  { x: 43, y: 117, color: "#ffd166", delay: "1.3s" },
  { x: 62, y: 119, color: "#ffe699", delay: "0.7s" },
  { x: 82, y: 118, color: "#7bdff2", delay: "1.0s" },
];

const ORNAMENTS = [
  { x: 53, y: 54, r: 3.1, fill: "#d63b47" },
  { x: 67, y: 66, r: 3.2, fill: "#e6b84c" },
  { x: 44, y: 74, r: 2.9, fill: "#d63b47" },
  { x: 76, y: 86, r: 3.3, fill: "#38a3a5" },
  { x: 55, y: 88, r: 3.4, fill: "#e6b84c" },
  { x: 35, y: 98, r: 3.0, fill: "#d63b47" },
  { x: 69, y: 102, r: 3.2, fill: "#d63b47" },
  { x: 87, y: 103, r: 3.0, fill: "#e6b84c" },
  { x: 49, y: 114, r: 3.4, fill: "#38a3a5" },
  { x: 72, y: 116, r: 3.5, fill: "#e6b84c" },
  { x: 29, y: 118, r: 2.9, fill: "#d63b47" },
  { x: 94, y: 120, r: 2.9, fill: "#d63b47" },
];

/**
 * Frosted & decorated Christmas tree inspired by the user's reference photos.
 * Twinkling fairy lights and warm golden star halo turn on in Dark mode.
 */
export const ChristmasTree = ({ isDark, className = "", style = {} }) => (
  <svg
    viewBox="0 0 120 148"
    className={`select-none pointer-events-none overflow-visible ${className}`}
    style={style}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="tree-star-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fff3b0" stopOpacity="0.95" />
        <stop offset="38%" stopColor="#ffd166" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="tree-ambient-glow" cx="50%" cy="58%" r="50%">
        <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.28" />
        <stop offset="65%" stopColor="#ffb703" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#ffb703" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="tree-pine-grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#266448" />
        <stop offset="100%" stopColor="#143728" />
      </linearGradient>
    </defs>

    {/* Warm ambient glow behind tree in dark mode */}
    <ellipse
      cx="60"
      cy="86"
      rx="58"
      ry="62"
      fill="url(#tree-ambient-glow)"
      style={{
        opacity: isDark ? 1 : 0,
        transition: "opacity 0.5s ease",
      }}
    />

    {/* Trunk */}
    <rect x="52" y="124" width="16" height="20" rx="2" fill="#5c3d2e" />
    <rect x="52" y="124" width="6" height="20" rx="1" fill="#472d21" />

    {/* Snow cushion under tree */}
    <ellipse cx="60" cy="143" rx="34" ry="5" fill={isDark ? "#ced8e6" : "#f5f8fc"} opacity="0.92" />

    {/* Tier 4 (Bottom) */}
    <path
      d="M60 72 L106 124 Q88 128 60 125 Q32 128 14 124 Z"
      fill="url(#tree-pine-grad)"
    />
    {/* Frosted snow tips tier 4 */}
    <path
      d="M15 123 Q23 114 31 121 Q41 112 51 121 Q60 113 69 121 Q79 112 89 121 Q97 115 105 123 Q90 127 60 124 Q30 127 15 123 Z"
      fill={isDark ? "#b8cae0" : "#edf3f9"}
      opacity="0.72"
    />

    {/* Tier 3 */}
    <path
      d="M60 54 L96 102 Q80 106 60 103 Q40 106 24 102 Z"
      fill="url(#tree-pine-grad)"
    />
    <path
      d="M25 101 Q34 93 43 99 Q52 91 60 99 Q69 91 78 99 Q87 93 95 101 Q80 105 60 102 Q40 105 25 101 Z"
      fill={isDark ? "#c3d4e8" : "#f1f6fb"}
      opacity="0.75"
    />

    {/* Tier 2 */}
    <path
      d="M60 36 L86 78 Q74 82 60 79 Q46 82 34 78 Z"
      fill="#21593f"
    />
    <path
      d="M35 77 Q43 70 51 76 Q60 69 69 76 Q77 70 85 77 Q73 81 60 78 Q47 81 35 77 Z"
      fill={isDark ? "#c9d9eb" : "#f4f8fc"}
      opacity="0.78"
    />

    {/* Tier 1 (Top) */}
    <path
      d="M60 22 L76 54 Q68 57 60 55 Q52 57 44 54 Z"
      fill="#2b6e4f"
    />
    <path
      d="M45 53 Q52 47 60 52 Q68 47 75 53 Q68 56 60 54 Q52 56 45 53 Z"
      fill={isDark ? "#d5e3f2" : "#f8fbff"}
      opacity="0.82"
    />

    {/* Garland wires */}
    <path
      d="M48 56 Q60 64 74 55 M38 77 Q60 88 83 76 M28 100 Q60 113 92 100"
      fill="none"
      stroke={isDark ? "#4d5947" : "#3a4d3f"}
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.75"
    />

    {/* Red festive bow near mid-tree */}
    <g transform="translate(65, 81) scale(0.85)">
      <path d="M0 0 C-9 -6 -13 4 -4 6 Z" fill="#c92a37" />
      <path d="M0 0 C9 -6 13 4 4 6 Z" fill="#e03a48" />
      <path d="M-2 3 L-6 13 L-1 10 L1 4 Z" fill="#b32430" />
      <path d="M2 3 L6 13 L1 10 L-1 4 Z" fill="#c92a37" />
      <circle cx="0" cy="2" r="2.6" fill="#ff5a67" />
    </g>

    {/* Bauble ornaments */}
    {ORNAMENTS.map((orb, i) => (
      <g key={i}>
        <circle cx={orb.x} cy={orb.y} r={orb.r} fill={orb.fill} />
        <circle cx={orb.x - orb.r * 0.3} cy={orb.y - orb.r * 0.3} r={orb.r * 0.32} fill="#fff" opacity="0.55" />
      </g>
    ))}

    {/* Fairy lights */}
    {FAIRY_LIGHTS.map((bulb, i) => (
      <g key={i}>
        {isDark && (
          <circle
            cx={bulb.x}
            cy={bulb.y}
            r="6.2"
            fill={bulb.color}
            opacity="0.28"
            className="winter-twinkle"
            style={{ animationDelay: bulb.delay }}
          />
        )}
        <circle
          cx={bulb.x}
          cy={bulb.y}
          r={isDark ? 2.4 : 1.7}
          fill={isDark ? bulb.color : "#e2e8f0"}
          opacity={isDark ? 1 : 0.72}
          className={isDark ? "winter-twinkle" : ""}
          style={isDark ? { animationDelay: bulb.delay } : undefined}
        />
      </g>
    ))}

    {/* Top star */}
    <circle
      cx="60"
      cy="19"
      r="19"
      fill="url(#tree-star-halo)"
      className={isDark ? "winter-star-pulse" : ""}
      style={{
        opacity: isDark ? 1 : 0,
        transition: "opacity 0.5s ease",
      }}
    />
    <path
      d="M60 7 L63.3 15.2 L72 15.8 L65.2 21.4 L67.4 30 L60 25.1 L52.6 30 L54.8 21.4 L48 15.8 L56.7 15.2 Z"
      fill={isDark ? "#ffe066" : "#d9a938"}
      stroke={isDark ? "#fff7cc" : "#a87e1b"}
      strokeWidth="0.9"
      className={isDark ? "winter-star-pulse" : ""}
    />
  </svg>
);

/**
 * Vintage wrought-iron street lamp with warm yellow cone light in Dark mode.
 */
export const StreetLamp = ({ isDark, id = "lamp-1", className = "", style = {} }) => {
  const haloId = `lamp-halo-${id}`;
  const coneId = `lamp-cone-${id}`;
  return (
    <svg
      viewBox="0 0 180 175"
      className={`select-none pointer-events-none overflow-visible ${className}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3b0" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#ffd166" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffb703" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={coneId} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#ffe184" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#ffd166" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#ffb703" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Downward warm light cone in dark mode */}
      <g
        style={{
          opacity: isDark ? 1 : 0,
          transition: "opacity 0.55s ease",
        }}
        className={isDark ? "winter-lamp-glow" : ""}
      >
        <polygon points="84,38 96,38 176,174 4,174" fill={`url(#${coneId})`} />
        <ellipse cx="90" cy="171" rx="76" ry="7" fill="#ffd166" opacity="0.22" />
        <circle cx="90" cy="34" r="36" fill={`url(#${haloId})`} />
      </g>

      {/* Post base */}
      <rect x="82" y="164" width="16" height="8" rx="1" fill="#1e242e" />
      <path d="M84 164 L87 148 L93 148 L96 164 Z" fill="#252c38" />
      {/* Slender wrought iron pole */}
      <rect x="87.8" y="45" width="4.4" height="106" fill="#232a35" />
      <rect x="86" y="118" width="8" height="3" rx="1" fill="#2f3947" />
      <rect x="86" y="54" width="8" height="3" rx="1" fill="#2f3947" />
      {/* Small decorative crossbar */}
      <rect x="78" y="49" width="24" height="2.4" rx="1" fill="#2f3947" />
      <circle cx="78" cy="50.2" r="1.8" fill="#3a4556" />
      <circle cx="102" cy="50.2" r="1.8" fill="#3a4556" />

      {/* Lantern body */}
      <path d="M80 28 L100 28 L97 44 L83 44 Z" fill={isDark ? "#ffe699" : "#d9e2ec"} opacity={isDark ? 0.96 : 0.78} />
      {isDark && <circle cx="90" cy="35" r="4.5" fill="#fffbe6" />}
      {/* Lantern cage frame */}
      <path
        d="M80 28 L100 28 L97 44 L83 44 Z M86.5 28 L87 44 M93.5 28 L93 44"
        fill="none"
        stroke="#1b212a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Lantern roof & finial */}
      <path d="M77 28 L90 17 L103 28 Z" fill="#1d242e" />
      <path d="M89 17 L90 11 L91 17 Z" fill="#1d242e" />
      <circle cx="90" cy="11" r="1.8" fill="#2d3748" />
      {/* Tiny snow cap on lantern roof */}
      <path
        d="M78.5 26.8 L90 17.5 L101.5 26.8 Q95 25 90 26.2 Q85 25 78.5 26.8 Z"
        fill={isDark ? "#cbd8e8" : "#f8fafc"}
        opacity="0.9"
      />
    </svg>
  );
};

/**
 * Single reindeer helper for Santa's sleigh team.
 */
const Reindeer = ({ x, y, lead = false, isDark = false, phaseOffset = 0 }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* Legs */}
    <g transform="translate(10, 26)">
      <path
        d="M0 0 L-3 12"
        stroke="#8d4b1f"
        strokeWidth="2.4"
        strokeLinecap="round"
        className={phaseOffset % 2 === 0 ? "winter-leg-a" : "winter-leg-b"}
      />
    </g>
    <g transform="translate(15, 26)">
      <path
        d="M0 0 L2 12"
        stroke="#a85a24"
        strokeWidth="2.4"
        strokeLinecap="round"
        className={phaseOffset % 2 === 0 ? "winter-leg-b" : "winter-leg-a"}
      />
    </g>
    <g transform="translate(26, 25)">
      <path
        d="M0 0 L2 11"
        stroke="#8d4b1f"
        strokeWidth="2.4"
        strokeLinecap="round"
        className={phaseOffset % 2 === 0 ? "winter-leg-a" : "winter-leg-b"}
      />
    </g>
    <g transform="translate(30, 25)">
      <path
        d="M0 0 L4 10"
        stroke="#b86528"
        strokeWidth="2.4"
        strokeLinecap="round"
        className={phaseOffset % 2 === 0 ? "winter-leg-b" : "winter-leg-a"}
      />
    </g>

    {/* Tail */}
    <ellipse cx="6" cy="21" rx="2.8" ry="1.8" fill="#f3dfc1" transform="rotate(-25 6 21)" />

    {/* Body */}
    <ellipse cx="20" cy="22" rx="13" ry="6.2" fill="#c46d2d" />
    <ellipse cx="20" cy="25.2" rx="9" ry="2.6" fill="#f2dec0" opacity="0.88" />
    {/* Subtle back spots */}
    <circle cx="15" cy="19.5" r="0.9" fill="#f7e8d0" opacity="0.8" />
    <circle cx="19" cy="18.5" r="0.9" fill="#f7e8d0" opacity="0.8" />
    <circle cx="23" cy="19.5" r="0.8" fill="#f7e8d0" opacity="0.8" />

    {/* Red harness */}
    <path d="M16 17 L16 27 M28 16.5 L26 26.5" stroke="#c92a37" strokeWidth="1.9" />
    <circle cx="27.2" cy="22" r="1.4" fill="#ffd166" />

    {/* Neck & head */}
    <path d="M27 19 L34 9 L39 11 L33 23 Z" fill="#c46d2d" />
    <ellipse cx="38.5" cy="10.5" rx="5.6" ry="3.6" fill="#c46d2d" transform="rotate(10 38.5 10.5)" />
    {/* Ear */}
    <ellipse cx="33.5" cy="8.2" rx="2.8" ry="1.3" fill="#a85a24" transform="rotate(-32 33.5 8.2)" />
    {/* Eye */}
    <circle cx="38.6" cy="9.4" r="0.9" fill="#1f1612" />
    {/* Antlers */}
    <path
      d="M35.5 7 L34.5 1 M35 4.2 L38 2.5 M37.5 7.2 L39.5 1.2 M38.5 4 L41.5 3.2"
      stroke="#6b3e1e"
      strokeWidth="1.35"
      strokeLinecap="round"
      fill="none"
    />
    {/* Nose (Rudolph glows on lead reindeer in dark mode!) */}
    {lead && isDark && <circle cx="44" cy="11.2" r="4.5" fill="#ff4d5a" opacity="0.38" />}
    <circle cx="44" cy="11.2" r={lead ? 1.8 : 1.3} fill={lead ? "#ff3b4a" : "#2d1f19"} />
  </g>
);

/**
 * Ornate red sleigh + 3 reindeer inspired by the user's reference image.
 */
export const SantaSleigh = ({
  isDark = false,
  withSanta = true,
  hasGift = true,
  className = "",
  style = {},
}) => (
  <svg
    viewBox="0 0 250 66"
    className={`select-none pointer-events-none overflow-visible ${className}`}
    style={style}
    aria-hidden="true"
  >
    {/* Reins connecting sleigh to 3 reindeer */}
    <path
      d="M66 31 Q88 38 110 28 Q134 38 158 28 Q182 38 206 28"
      fill="none"
      stroke="#5d2e18"
      strokeWidth="1.3"
    />
    <path
      d="M66 33 Q92 42 120 30 Q144 41 168 30 Q192 41 215 30"
      fill="none"
      stroke="#8d4b1f"
      strokeWidth="0.9"
      opacity="0.7"
    />

    {/* Sleigh + optional Santa */}
    <g>
      {/* Gift sack in sleigh */}
      <ellipse cx="26" cy="30" rx="9" ry="8" fill="#8b5a2b" />
      <path d="M22 23 L26 20 L30 23" fill="none" stroke="#c92a37" strokeWidth="1.6" />
      {hasGift && (
        <g transform="translate(18, 22)">
          <rect x="0" y="0" width="10" height="9" rx="1" fill="#e63946" />
          <rect x="4" y="0" width="2" height="9" fill="#ffd166" />
          <rect x="0" y="3.5" width="10" height="2" fill="#ffd166" />
        </g>
      )}

      {/* Santa sitting in sleigh */}
      {withSanta && (
        <g transform="translate(36, 12)">
          {/* Coat torso */}
          <path d="M4 22 C4 12 16 12 17 22 Z" fill="#d62828" />
          <rect x="4" y="20" width="13" height="2.6" rx="1" fill="#f8fafc" />
          {/* Arm holding reins */}
          <path d="M13 17 L24 19" stroke="#d62828" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="25" cy="19.2" r="2" fill="#1e242e" />
          {/* Head */}
          <circle cx="10.5" cy="10" r="4.8" fill="#f7c8a8" />
          {/* Beard */}
          <path d="M6.5 11 C7 17 15 17 14.8 11 Z" fill="#f8fafc" />
          {/* Eye */}
          <circle cx="12.2" cy="9.2" r="0.8" fill="#1f1612" />
          {/* Hat */}
          <path d="M5.6 8 C6 2 14 1.5 15 7.5 Z" fill="#d62828" />
          <path d="M4 7.5 L0 9.5 L4 10 Z" fill="#d62828" />
          <circle cx="0" cy="9.5" r="1.8" fill="#f8fafc" />
          <rect x="5" y="7" width="10.5" height="2.2" rx="1" fill="#f8fafc" />
        </g>
      )}

      {/* Gold runners */}
      <path
        d="M12 52 L68 52 C74 52 76 47 72 44 M22 46 L22 52 M56 46 L56 52"
        fill="none"
        stroke="#e6b84c"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Red ornate sleigh body */}
      <path
        d="M10 31 C10 25 22 25 22 33 L48 33 C52 24 64 23 64 31 C64 38 62 46 56 47 L22 47 C13 47 10 39 10 31 Z"
        fill="#d62828"
        stroke="#e6b84c"
        strokeWidth="2"
      />
      <path d="M16 40 Q38 45 58 39" fill="none" stroke="#ffd166" strokeWidth="1.2" opacity="0.85" />
    </g>

    {/* 3 Reindeer */}
    <Reindeer x={88} y={10} phaseOffset={0} isDark={isDark} />
    <Reindeer x={138} y={10} phaseOffset={1} isDark={isDark} />
    <Reindeer x={188} y={10} lead phaseOffset={2} isDark={isDark} />
  </svg>
);

/**
 * Compact walking Santa for the "land & place gift under the tree" scenario.
 */
export const WalkingSanta = ({ hasGift = true, waving = false, facing = -1, className = "", style = {} }) => (
  <svg
    viewBox="0 0 42 54"
    className={`select-none pointer-events-none overflow-visible ${className}`}
    style={{
      transform: `scaleX(${facing === -1 ? -1 : 1})`,
      ...style,
    }}
    aria-hidden="true"
  >
    {/* Legs / Boots */}
    <g transform="translate(15, 37)">
      <path
        d="M0 0 L0 11 L4 11"
        stroke="#1b1f27"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        className={waving ? "" : "winter-santa-leg-a"}
      />
    </g>
    <g transform="translate(24, 37)">
      <path
        d="M0 0 L0 11 L4 11"
        stroke="#1b1f27"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        className={waving ? "" : "winter-santa-leg-b"}
      />
    </g>

    {/* Coat body */}
    <path d="M11 21 C11 16 29 16 29 21 L31 37 L9 37 Z" fill="#d62828" />
    {/* Belt */}
    <rect x="10" y="29" width="20" height="3.2" fill="#1b1f27" />
    <rect x="18" y="28.3" width="4.8" height="4.6" rx="0.6" fill="none" stroke="#ffd166" strokeWidth="1.2" />
    {/* White fur coat trim */}
    <rect x="8.5" y="35.5" width="23" height="3.2" rx="1.6" fill="#f8fafc" />

    {/* Head */}
    <circle cx="20" cy="13" r="5.6" fill="#f7c8a8" />
    {/* Beard */}
    <path d="M14.5 14.5 C15 22 25 22 25.5 14.5 Z" fill="#f8fafc" />
    {/* Eye */}
    <circle cx="22.3" cy="12" r="0.95" fill="#1f1612" />
    {/* Hat */}
    <path d="M14.2 10.2 C15 3 25 2.5 25.8 10 Z" fill="#d62828" />
    <path d="M14.5 7 L9 12 L13.5 12.5 Z" fill="#d62828" />
    <circle cx="8.5" cy="12.5" r="2.1" fill="#f8fafc" />
    <rect x="13.5" y="9.2" width="13" height="2.6" rx="1.3" fill="#f8fafc" />

    {/* Arm: holding gift or waving */}
    {waving ? (
      <g transform="translate(26, 20)" className="winter-santa-wave">
        <path d="M0 0 L7 -10" stroke="#d62828" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="7.5" cy="-10.8" r="2.3" fill="#1b1f27" />
      </g>
    ) : (
      <path d="M25 23 L32 25" stroke="#d62828" strokeWidth="4.2" strokeLinecap="round" />
    )}

    {/* Wrapped gift box carried */}
    {hasGift && (
      <g transform="translate(26, 20)">
        <rect x="0" y="0" width="12" height="11" rx="1" fill="#e63946" />
        <rect x="5" y="0" width="2" height="11" fill="#ffd166" />
        <rect x="0" y="4.5" width="12" height="2" fill="#ffd166" />
      </g>
    )}
  </svg>
);

/**
 * Clean flat-vector Santa hat matching the user's reference style.
 * Supports horizontal mirroring (`flipped`) so the hanging tail drapes down the left corner of the avatar.
 */
export const SantaHat = ({ flipped = true, className = "", style = {} }) => (
  <svg
    viewBox="0 0 120 132"
    className={`select-none pointer-events-none overflow-visible ${className}`}
    style={style}
    aria-hidden="true"
  >
    <g transform={flipped ? "translate(120, 0) scale(-1, 1)" : undefined}>
      {/* White fur cuff band with icy-blue lower shading */}
      <path
        d="M19 34 C9 42 5 54 6 62 C12 58 18 60 28 63 C50 69 78 76 96 78 C105 79 109 75 109 67 C109 57 107 49 101 44 Z"
        fill="#cdeaf0"
      />
      {/* Crisp white top highlight on cuff */}
      <path
        d="M18 35 C10 43 9 52 14 55 C23 59 42 62 56 61 C63 60 66 56 66 49 C66 43 60 39 51 37 C39 34 28 33 18 35 Z"
        fill="#ffffff"
      />

      {/* Rounded red dome */}
      <path
        d="M23 32 C31 12 50 4 70 6 C88 8 103 20 112 38 C115 44 114 50 107 53 C92 50 68 41 23 32 Z"
        fill="#e04640"
      />
      {/* Soft inner shadow under the dome curve */}
      <path
        d="M52 38 C60 34 66 28 66 19 C71 27 78 39 84 47 C72 44 61 41 52 38 Z"
        fill="#c2332e"
      />

      {/* Hanging tail inner dark crease */}
      <path
        d="M64 17 C76 26 86 44 89 65 L92 100 C93 102 95 101 96 97 C99 77 101 57 104 42 C108 38 113 39 114 45 C112 50 109 53 105 53 C102 45 96 34 86 24 C79 18 71 15 64 17 Z"
        fill="#a32522"
      />
      {/* Deep back fold under right edge */}
      <path
        d="M103 42 C108 38 114 40 114 46 C113 51 108 55 102 55 L103 42 Z"
        fill="#be322d"
      />

      {/* Main long drooping tail draping downward */}
      <path
        d="M65 18 C78 24 89 35 97 49 C101 56 102 64 100 76 C97 92 94 100 92 104 C90 105 88 104 88 101 C88 86 85 68 80 51 C75 37 70 26 65 18 Z"
        fill="#e04640"
      />

      {/* Subtle top fold highlight line */}
      <path
        d="M65 18 C73 25 81 36 86 50"
        fill="none"
        stroke="#9a201d"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Fluffy pom-pom with icy-blue shaded rim */}
      <circle cx="90" cy="113" r="14.5" fill="#cdeaf0" />
      <circle cx="89.5" cy="109.5" r="9.2" fill="#ffffff" />
      <ellipse cx="92" cy="111.5" rx="6.5" ry="5" fill="#ffffff" />
    </g>
  </svg>
);

/**
 * Vintage wind-up music box placed beside the Christmas tree.
 * Animates lid, spinning key, warm glow, and rising musical notes when playing.
 */
export const MusicBox = ({ isPlaying = false, isDark = false, className = "", style = {} }) => (
  <svg
    viewBox="0 0 64 68"
    className={`select-none overflow-visible ${className}`}
    style={style}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="musicbox-glow" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="#ffe184" stopOpacity="0.65" />
        <stop offset="60%" stopColor="#ffd166" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#ffd166" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Warm aura when playing */}
    <circle
      cx="32"
      cy="44"
      r="28"
      fill="url(#musicbox-glow)"
      style={{
        opacity: isPlaying ? (isDark ? 1 : 0.6) : 0,
        transition: "opacity 0.4s ease",
      }}
    />

    {/* Floating musical notes when playing */}
    {isPlaying && (
      <g className="pointer-events-none">
        <text
          x="18"
          y="26"
          fontSize="11"
          fill={isDark ? "#ffe066" : "#d97706"}
          className="winter-music-note"
          style={{ animationDelay: "0s" }}
        >
          ♪
        </text>
        <text
          x="33"
          y="22"
          fontSize="13"
          fill={isDark ? "#ffd166" : "#dc2626"}
          className="winter-music-note"
          style={{ animationDelay: "0.75s" }}
        >
          ♫
        </text>
        <text
          x="44"
          y="28"
          fontSize="10"
          fill={isDark ? "#fff3b0" : "#2563eb"}
          className="winter-music-note"
          style={{ animationDelay: "1.45s" }}
        >
          ♪
        </text>
      </g>
    )}

    <g className={isPlaying ? "winter-music-wobble" : ""}>
      {/* Brass winding key anchored to the right side of the box */}
      <g transform="translate(48, 50)">
        {/* Stationary shaft connected firmly to box */}
        <rect x="0" y="-1.5" width="7" height="3" rx="1" fill="#d4a024" />
        {/* Spinning butterfly handle */}
        <g className={isPlaying ? "winter-key-spin" : ""}>
          <ellipse cx="9" cy="-2.8" rx="3.2" ry="2.2" fill="none" stroke="#e6b84c" strokeWidth="1.7" />
          <ellipse cx="9" cy="2.8" rx="3.2" ry="2.2" fill="none" stroke="#e6b84c" strokeWidth="1.7" />
        </g>
      </g>

      {/* Shadow */}
      <ellipse cx="30" cy="63" rx="20" ry="3.2" fill={isDark ? "rgba(0,0,0,0.45)" : "rgba(30,41,59,0.2)"} />

      {/* Open/closed hinged lid */}
      <g
        style={{
          transformOrigin: "12px 41px",
          transform: isPlaying ? "rotate(-28deg)" : "rotate(0deg)",
          transition: "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        <path d="M11 41 L49 41 L47 34 Q30 31 13 34 Z" fill="#8c4a2f" stroke="#5a2e1d" strokeWidth="1" />
        <path d="M13 36 Q30 33.5 47 36" fill="none" stroke="#e6b84c" strokeWidth="1.1" />
        {/* Tiny snow cap on lid */}
        <path d="M14 34 Q22 30 30 33 Q38 30 46 34 Q38 35.5 30 34.5 Q22 35.5 14 34 Z" fill={isDark ? "#cbd8e8" : "#ffffff"} opacity="0.88" />
      </g>

      {/* Inner golden chime glow visible when open */}
      {isPlaying && (
        <rect x="14" y="39" width="32" height="3" rx="1" fill="#ffd166" opacity="0.95" />
      )}

      {/* Wooden box body */}
      <rect x="12" y="41" width="36" height="20" rx="2" fill="#7a3e26" stroke="#4f2616" strokeWidth="1" />
      {/* Gold decorative trim band */}
      <rect x="12" y="41" width="36" height="3.2" fill="#e6b84c" />
      <rect x="12" y="58" width="36" height="3" fill="#c99626" />
      {/* Front brass clasp & heart/note medallion */}
      <circle cx="30" cy="50.5" r="4.8" fill="#e6b84c" stroke="#9e7415" strokeWidth="0.9" />
      <text x="30" y="53.6" textAnchor="middle" fontSize="8" fill="#5a2e1d" fontWeight="bold">
        ♪
      </text>
      {/* Tiny feet */}
      <rect x="14" y="60.5" width="5" height="2.6" rx="1" fill="#4f2616" />
      <rect x="41" y="60.5" width="5" height="2.6" rx="1" fill="#4f2616" />
    </g>
  </svg>
);
