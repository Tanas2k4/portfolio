import React from "react";
import ProjectLayout from "../components/ProjectLayout";
import { useApp } from "../context/AppContext";

const Rookwork = () => {
  const { t } = useApp();

  return (
    <ProjectLayout
      title="Rookwork"
      subtitle={t.rookworkSubtitle}
      description={t.rookworkDesc}
      technologies={[
        "Spring Boot 4",
        "Java 21",
        "PostgreSQL",
        "Flyway",
        "WebSocket",
        "JWT",
        "AWS S3 / SES",
        "React 19",
        "TypeScript",
        "TailwindCSS v4",
        "Electron 28",
      ]}
      features={[
        t.rookworkFeature1,
        t.rookworkFeature2,
        t.rookworkFeature3,
        t.rookworkFeature4,
        t.rookworkFeature5,
        t.rookworkFeature6,
      ]}
      summaryText={t.rookworkSummary}
      videoEmbedUrl="https://drive.google.com/file/d/1M-jo1s4SRyNbwyOAYS7s48lr_-rI03py/preview"
      statusNote={t.rookworkStatusNote}
      demoLink="https://warmdrobe.rookwork.asia/"
      sourceLink="https://github.com/warmdrobe/rookwork-backend-sb"
      footerNav={{
        right: { to: "/home/zein-teamplanner", label: "Zein Team Planner" },
      }}
    />
  );
};

export default Rookwork;
