import { useAutoAnimate } from "@formkit/auto-animate/react";
import { BiLinkExternal, BiCodeAlt } from "react-icons/bi";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import zeinTeamPlannerImg from "../assets/zein-teamplanner.png";
import zeinIdeImg from "../assets/zein-ide.png";
import hutechIdeImg from "../assets/hutech-ide.png";
import picsocailApi from "../assets/picSocialApi.png";
import rookworkLogo from "../assets/rookwork-logo.png";

import TechBadge from "./ui/TechBadge";
import { getFontFamily } from "../utils/i18n";

const Projects = () => {
  const { language, t } = useApp();
  const [parent] = useAutoAnimate();

  const projectsData = [
    {
      image: rookworkLogo,
      isLogo: true,
      title: "Rookwork",
      category: "web-desktop",
      categoryLabel: "Web / Desktop",
      descriptionKey: "rookworkShortDesc",
      description: "Unified team & project management workspace",
      technologies: [
        "Spring Boot 4",
        "PostgreSQL",
        "WebSocket",
        "AWS S3 / SES",
        "React 19",
        "Electron 28",
      ],
      link: "/home/rookwork",
      isExternal: false,
    },
    {
      image: picsocailApi,
      title: "PicSocial API",
      category: "backend",
      categoryLabel: "Backend",
      descriptionKey: "apiForPicSocialWebApp",
      description: "API for PicSocial web app",
      technologies: ["ASP.NET Core", "SQL Server", "EF Core", "JWT"],
      link: "https://tanas2k4.github.io/picsocial-api-docs/",
      isExternal: true,
    },
    {
      image: zeinTeamPlannerImg,
      title: "Zein Team Planner",
      category: "backend",
      categoryLabel: "Backend",
      descriptionKey: "forStudentTeamWork",
      description: "For student team work",
      technologies: [
        "ASP.NET Core",
        "Entity Framework",
        "Bootstrap 5",
        "SQL Server",
        "SignalR",
      ],
      link: "/home/zein-teamplanner",
      isExternal: false,
    },
    {
      image: zeinIdeImg,
      title: "Zein IDE",
      category: "ide",
      categoryLabel: "Desktop / IDE",
      descriptionKey: "forStudentLearnCode",
      description: "For student learn code",
      technologies: [
        "TypeScript",
        "TailwindCSS",
        "Node.js",
        "Eclipse Theia",
        "Electron",
      ],
      link: "/home/zein-ide",
      isExternal: false,
    },
    {
      image: hutechIdeImg,
      title: "HUTECH IDE",
      category: "ide",
      categoryLabel: "Desktop / IDE",
      descriptionKey: "forStudentLearnCode",
      description: "For student learn code",
      technologies: [
        "TypeScript",
        "TailwindCSS",
        "Node.js",
        "Eclipse Theia",
        "Electron",
      ],
      link: "/home/hutech-ide",
      isExternal: false,
    },
  ];

  return (
    <section
      id="projects"
      className="w-full py-4 bg-transparent"
      style={{ fontFamily: getFontFamily(language) }}
    >
      <div className="w-full">
        {/* Projects List (Row format) */}
        <div className="min-h-[30rem]" ref={parent}>
          <div className="flex flex-col gap-6">
            {projectsData.map((project) => (
              <div
                key={project.title}
                className="group flex flex-col md:flex-row gap-6 p-4 border theme-card transition-all duration-350 hover:border-[var(--text-muted)]"
              >
                {/* Thumbnail Box */}
                <div
                  className={`relative w-full md:w-48 aspect-video md:aspect-auto md:h-28 overflow-hidden border border-[var(--border-subtle)] flex-shrink-0 ${
                    project.isLogo ? "bg-white p-4" : "bg-[var(--bg-secondary)]"
                  }`}
                >
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                      project.isLogo ? "object-contain" : "object-cover"
                    }`}
                  />
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-none text-[10px] font-medium text-white">
                    {project.categoryLabel}
                  </div>

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
                    {project.isExternal ? (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${project.title}`}
                        className="p-2 bg-white text-black rounded-none hover:scale-110 transition-transform"
                      >
                        <BiLinkExternal size={16} />
                      </a>
                    ) : (
                      <Link
                        to={project.link}
                        aria-label={`View details for ${project.title}`}
                        className="p-2 bg-white text-black rounded-none hover:scale-110 transition-transform"
                      >
                        <BiCodeAlt size={16} />
                      </Link>
                    )}
                  </div>
                </div>

                {/* Content Info */}
                <div className="flex-1 flex flex-col justify-between py-0.5">
                  <div>
                    <h3 className="text-lg font-bold mb-1 tracking-tight group-hover:opacity-85 transition-opacity text-[var(--text-primary)]">
                      {project.title}
                    </h3>
                    <p className="text-sm mb-4 leading-relaxed text-[var(--text-secondary)] max-w-2xl">
                      {project.descriptionKey
                        ? t[project.descriptionKey]
                        : project.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <TechBadge key={tech} tech={tech} size="sm" />
                      ))}
                    </div>

                    {/* View Details Link */}
                    <div>
                      {project.isExternal ? (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] hover:underline"
                        >
                          <span>{t.viewDetails}</span>
                          <BiLinkExternal />
                        </a>
                      ) : (
                        <Link
                          to={project.link}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] hover:underline"
                        >
                          <span>{t.viewDetails}</span>
                          <BiLinkExternal />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
