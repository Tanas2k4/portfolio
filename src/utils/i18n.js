/**
 * Shared tiny localization helpers to avoid repeating 3-way language ternaries.
 */
export function getFontFamily(language) {
  if (language === "vi") return "Inter, sans-serif";
  if (language === "ja") return "'Noto Sans JP', sans-serif";
  return "inherit";
}

export function getLocaleCode(language) {
  if (language === "vi") return "vi-VN";
  if (language === "ja") return "ja-JP";
  return "en-US";
}

export function pickLang(language, { en, vi, ja }) {
  if (language === "vi") return vi;
  if (language === "ja") return ja;
  return en;
}
