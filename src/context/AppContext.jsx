/* eslint-disable react-refresh/only-export-components */
import { useState, useEffect, createContext, useContext } from "react";
import { useNavigate as useReactNavigate, Link } from "react-router-dom";

const AppContext = createContext();

function getInitialTheme() {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") return saved;
  const hour = new Date().getHours();
  return hour >= 18 || hour < 6 ? "dark" : "light";
}

export const AppProvider = ({ children }) => {
  const navigate = useReactNavigate();
  const [theme, setTheme] = useState(getInitialTheme);
  const [snowEnabled, setSnowEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("snowEnabled") !== "false";
  });
  const [language, setLanguageState] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("language");
      if (saved === "en" || saved === "vi" || saved === "ja") return saved;
    }
    return "en";
  });

  const setLanguage = (code) => {
    if (code === "en" || code === "vi" || code === "ja") {
      setLanguageState(code);
      localStorage.setItem("language", code);
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    const metaTheme = document.head.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", theme === "dark" ? "#0e131d" : "#f6f4ee");
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      return next;
    });
  };

  const toggleSnow = () => {
    setSnowEnabled((prev) => {
      const next = !prev;
      localStorage.setItem("snowEnabled", String(next));
      return next;
    });
  };

  const toggleLanguage = () => {
    setLanguageState((prev) => {
      const order = ["en", "vi", "ja"];
      const next = order[(order.indexOf(prev) + 1) % order.length];
      localStorage.setItem("language", next);
      return next;
    });
  };

  const translations = {
    en: {
      //Navbar
      home: "Home",
      projects: "Projects",
      blog: "Blogs",
      contact: "Contact",

      // Intro
      helloIm: "Hello! I'm",
      myname: "TRAN TRONG TAN",
      location:
        "2004, Ben Tre, Vietnam | Studying at HUTECH University (2022 - Present)",
      introDescription: (
        <>
          Creator of{" "}
          <a
            href="https://askly.forum/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:underline text-pink-600 transition-colors"
          >
            askly
          </a>{" "}
          and co-creator of{" "}
          <a
            href="https://warmdrobe.rookwork.asia/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:underline text-pink-600 transition-colors"
          >
            Rookwork
          </a>
          . Recent Software Engineering graduate, and quite into Linux.
        </>
      ),
      goToGithub: "Go to GitHub",
      downloadCV: "Download CV",
      connect: "Connect",
      // About Me

      abProjects: "Projects",
      abAwards: "Awards",
      abCertificates: "Certificates",
      // Tech
      technologies: "Technologies",
      // Projects
      myProjects: "My Projects",
      rookworkShortDesc:
        "Unified team & project management workspace (Web & Desktop)",
      forStudentTeamWork: "for student team work",
      forStudentLearnCode: "for student learn code",
      viewDetails: "View Details",
      //blog
      myBlog: "My Blogs",
      viewAllPosts: "View All Posts",
      readMore: "Read more",
      // Contact
      getInTouch: "Get in touch",
      contactDescription:
        "If you want to contact, send me an E-mail through this button and i'll respond Whenever I can",
      contactMe: "Contact Me",
      // Project Pages
      backToHome: "Home",
      overview: "Overview",
      techStack: "Tech Stack",
      keyFeatures: "Key Features",
      technologiesUsed: "Technologies Used",
      overallSummary: "Overall Summary",
      tryLiveDemo: "Try Live Demo",
      viewSourceCode: "View Source Code",
      // Rookwork
      rookworkSubtitle:
        "A unified, calm workspace for tasks, timelines, calendars, and real-time team collaboration",
      rookworkDesc:
        "Rookwork is a team and project management platform co-created by the Warmdrobe team, where I serve as Project Lead & Software Engineer. Built with Spring Boot 4 (Java 21), PostgreSQL, and React 19 + Electron, it brings Kanban boards, List views, Gantt timelines with dependencies, calendars, work logs, and real-time notifications together across both web and desktop.",
      rookworkFeature1:
        "Multi-view workspace: drag-and-drop Kanban Board, List view, Timeline (Gantt with dependencies), Calendar, and Overview dashboard",
      rookworkFeature2:
        "Customizable workflows with dynamic project statuses, transition rules, custom issue types, sub-tasks, and multi-assignee issues",
      rookworkFeature3:
        "Real-time collaboration via WebSocket notifications, activity streams, work logs, and rich-text comments (TipTap) with emoji reactions",
      rookworkFeature4:
        "Cloud infrastructure on AWS: S3 for issue/file attachments, SES for email invitations & OTP flows, and Secrets Manager for config",
      rookworkFeature5:
        "Production-grade security: Spring Security with JWT + refresh tokens, Google login, OTP verification with attempt limits, Bucket4j rate limiting, and Jsoup/DOMPurify XSS sanitization",
      rookworkFeature6:
        "Cross-platform delivery: React 19 + TypeScript + TailwindCSS v4 web app paired with an Electron desktop build and 26 Flyway database migrations",
      rookworkSummary:
        "Rookwork is our flagship Warmdrobe product designed to make teamwork simple and clutter-free. On the backend, it features a modular Spring Boot 4 architecture backed by PostgreSQL, Flyway migrations, AWS S3/SES, WebSocket real-time updates, and hardened API security. On the frontend, it delivers a fast React 19 + TypeScript interface available on both browser and Electron desktop.",
      rookworkStatusNote:
        "Note: The server is currently stopped and we are planning to redeploy the project soon.",
      // Zein Team Planner
      zeinTeamPlannerSubtitle:
        "A comprehensive team management tool for student collaboration",
      zeinTeamPlannerDesc:
        "Zein Team Planner is a project management platform designed specifically for student teams. It streamlines team collaboration, task management, and project tracking to help students work more efficiently together. This was my very first complete web application after learning the fundamentals, so I focused heavily on the backend while the HTML/CSS interface was mostly generated with AI (a bit AI-slop, admittedly). Still, I learned a ton from building it, which is why I keep it here as a milestone.",
      zeinTeamPlannerFeature1:
        "Manage task lists (Tasks) and event schedules (Events)",
      zeinTeamPlannerFeature2: "Assign users/responsible persons to each task",
      zeinTeamPlannerFeature3:
        "Categorize and display task status (Todo, In Progress, Done)",
      zeinTeamPlannerFeature4: "Manage deadlines and creation dates",
      zeinTeamPlannerFeature5: "Calendar view to track Tasks and Events",
      zeinTeamPlannerFeature6:
        "Integrated Dashboard with charts and detailed insights",
      zeinTeamPlannerFeature7: "Notifications for each activity or user action",
      zeinTeamPlannerSummary:
        "The project is a task and event management web application built with ASP.NET Core, Entity Framework, SQL Server, and Bootstrap 5. It provides essential features such as task and event tracking, user assignment, status management, calendar integration, dashboard visualization, and real-time notifications.",
      // Zein IDE
      zeinIDESubtitle: "code editor for programming beginners",
      zeinIDEDesc: (
        <>
          Zein IDE is an IDE built using the Eclipse Theia framework that runs on
          both browser and desktop. It offers a modular and customizable coding
          environment and serves as the foundation for projects like{" "}
          <Link
            to="/home/hutech-ide"
            className="underline font-semibold text-[var(--text-primary)] hover:opacity-80"
          >
            HUTECH IDE
          </Link>
          , which are tailored for student learning and practice.
        </>
      ),
      zeinIDEDemoNotePrefix: "Note: You can also watch this demo directly on",
      zeinIDEFeature1:
        "Code editing with syntax highlighting and basic code suggestions",
      zeinIDEFeature2:
        "Supports multiple programming languages: C/C++, Java, and Python",
      zeinIDEFeature3:
        "Displays error messages and basic debugging tools for troubleshooting",
      zeinIDEFeature4:
        "Runs seamlessly on both browser and desktop application versions",
      zeinIDEFeature5: "Multiple theme options including dark and light modes",
      zeinIDEFeature6:
        "Integrated an AI assistant to support developers with coding guidance and problem-solving suggestions without directly generating code.",
      zeinIDESummary:
        "Zein IDE is a modular, customizable IDE built on Eclipse Theia that runs on both browser and desktop. It supports C/C++, Java, and Python with syntax highlighting, error display, debugging, theme options, and an AI coding assistant, and serves as the foundation for HUTECH IDE.",
      // HUTECH IDE
      hutechIDESubtitle:
        "A specialized IDE platform for HUTECH students to practice coding",
      hutechIDEDesc:
        "HUTECH IDE is a customized fork of the Zein IDE project, developed for HUTECH University students. It offers an online programming environment where students can practice coding, complete exercises, and receive instant feedback designed to support their learning experience.",
      hutechIDESummary:
        "The HUTECH IDE provides a simple coding environment with syntax highlighting, code suggestions, and error reporting features. It supports C/C++, Java, and Python, allowing users to write and test code efficiently. The platform also includes basic debugging tools and offers both dark and light themes. It is available in both web and desktop versions for flexible use.",
    },
    vi: {
      //Navbar
      home: "Trang chủ",
      projects: "Dự án",
      blog: "Blog",
      contact: "Liên hệ",

      // Intro
      helloIm: "Xin chào! mình là",
      myname: "TRẦN TRỌNG TẤN",
      location:
        "2004, Bến Tre, Việt Nam | Đang học tại Đại học HUTECH (2022 - Hiện tại)",
      introDescription: (
        <>
          Sáng lập{" "}
          <a
            href="https://askly.forum/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:underline text-pink-600 transition-colors"
          >
            Askly
          </a>{" "}
          và đồng sáng lập{" "}
          <a
            href="https://warmdrobe.rookwork.asia/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:underline text-pink-600 transition-colors"
          >
            Rookwork
          </a>
          . Kỹ sư phần mềm trẻ mới ra trường và cũng khá thích Linux.{" "}
        </>
      ),
      goToGithub: "Đến GitHub",
      downloadCV: "Tải CV",
      connect: "Kết nối",
      // About Me

      abProjects: "Dự án",
      abAwards: "Giải thưởng",
      abCertificates: "Chứng chỉ",
      // Tech
      technologies: "Công nghệ",
      // Projects
      myProjects: "Dự án của tôi",
      rookworkShortDesc:
        "Nền tảng quản lý dự án và làm việc nhóm đa nền tảng (Web & Desktop)",
      apiForPicSocialWebApp: "API cho ứng dụng web PicSocial",
      forStudentTeamWork: "dành cho làm việc nhóm sinh viên",
      forStudentLearnCode: "Dành cho sinh viên học lập trình",
      viewDetails: "Xem chi tiết",
      //blog
      myBlog: "Blog của tôi",
      viewAllPosts: "Xem tất cả",
      readMore: "Xem thêm",
      // Contact
      getInTouch: "Liên hệ với tôi",
      contactDescription:
        "Nếu bạn muốn liên hệ, hãy gửi e-mail cho tôi qua nút bên dưới và tôi sẽ phản hồi sớm nhất có thể",
      contactMe: "Liên hệ",
      // Project Pages
      backToHome: "Trang chủ",
      overview: "Tổng quan",
      techStack: "Công nghệ",
      keyFeatures: "Tính năng chính",
      technologiesUsed: "Công nghệ sử dụng",
      overallSummary: "Tổng kết",
      tryLiveDemo: "Demo",
      viewSourceCode: "Mã nguồn",
      // Rookwork
      rookworkSubtitle:
        "Không gian làm việc hợp nhất cho quản lý task, timeline, lịch và cộng tác nhóm thời gian thực",
      rookworkDesc:
        "Rookwork là nền tảng quản lý dự án và làm việc nhóm do nhóm Warmdrobe đồng sáng lập, trong đó tôi đảm nhận vai trò Project Lead & Software Engineer. Xây dựng trên Spring Boot 4 (Java 21), PostgreSQL và React 19 + Electron, Rookwork gom Kanban board, List view, Gantt timeline (có phụ thuộc giữa các task), lịch, work log và thông báo real-time vào một không gian thống nhất trên cả web và desktop.",
      rookworkFeature1:
        "Đa góc nhìn làm việc: Kanban Board kéo thả, List view, Timeline (Gantt hỗ trợ phụ thuộc task), Calendar và trang Overview tổng quan",
      rookworkFeature2:
        "Workflow linh hoạt: trạng thái dự án động, quy tắc chuyển trạng thái (status transitions), loại issue tùy chỉnh, sub-task và giao nhiều người thực hiện",
      rookworkFeature3:
        "Cộng tác thời gian thực với thông báo WebSocket, nhật ký hoạt động, work log và bình luận rich-text (TipTap) kèm thả emoji reaction",
      rookworkFeature4:
        "Hạ tầng AWS: lưu trữ tệp đính kèm trên AWS S3, gửi lời mời & OTP qua AWS SES, quản lý cấu hình bảo mật bằng Secrets Manager",
      rookworkFeature5:
        "Bảo mật chuẩn production: Spring Security với JWT + refresh token, đăng nhập Google, xác thực OTP giới hạn số lần sai, rate limiting bằng Bucket4j và chống XSS bằng Jsoup/DOMPurify",
      rookworkFeature6:
        "Đa nền tảng Web & Desktop: React 19 + TypeScript + TailwindCSS v4 đóng gói song song cùng Electron và quản lý schema bằng 26 bản Flyway migration",
      rookworkSummary:
        "Rookwork là sản phẩm trọng điểm của nhóm Warmdrobe hướng tới trải nghiệm quản lý nhóm gọn gàng, tập trung. Backend dùng kiến trúc Spring Boot 4 kết hợp PostgreSQL, Flyway, AWS S3/SES, WebSocket real-time và nhiều lớp bảo mật API; Frontend dùng React 19 + TypeScript chạy mượt trên cả trình duyệt lẫn ứng dụng desktop Electron.",
      rookworkStatusNote:
        "Lưu ý: Dự án hiện đã dừng server và đang lên kế hoạch triển khai lại.",
      // Zein Team Planner
      zeinTeamPlannerSubtitle: "Công cụ quản lý nhóm toàn diện cho sinh viên",
      zeinTeamPlannerDesc:
        "Zein Team Planner là nền tảng quản lý dự án được thiết kế dành riêng cho nhóm sinh viên. Nó giúp tối ưu hóa việc cộng tác nhóm, quản lý công việc và theo dõi dự án để sinh viên làm việc hiệu quả hơn. Đây là dự án web application hoàn chỉnh đầu tiên mình làm sau khi học xong kiến thức nền tảng, nên mình chỉ chú trọng vào phần backend, còn giao diện HTML/CSS phần lớn do AI tạo (nên nhìn hơi 'AI slop'). Tuy nhiên đây là dự án đầu tay và mình đã học được rất nhiều từ nó nên vẫn muốn giữ lại ở đây làm kỷ niệm và dấu mốc.",
      zeinTeamPlannerFeature1:
        "Quản lý danh sách công việc (Tasks) và lịch trình sự kiện (Events)",
      zeinTeamPlannerFeature2:
        "Phân công người dùng/người phụ trách cho từng công việc",
      zeinTeamPlannerFeature3:
        "Phân loại và hiển thị trạng thái công việc (Todo, In Progress, Done)",
      zeinTeamPlannerFeature4: "Quản lý thời hạn và ngày tạo",
      zeinTeamPlannerFeature5: "Chế độ xem lịch để theo dõi Tasks and Events",
      zeinTeamPlannerFeature6:
        "Dashboard tích hợp với biểu đồ và thông tin chi tiết",
      zeinTeamPlannerFeature7:
        "Thông báo cho mỗi hoạt động hoặc hành động của người dùng",
      zeinTeamPlannerSummary:
        "Dự án là ứng dụng web quản lý công việc và sự kiện được xây dựng bằng ASP.NET Core, Entity Framework, SQL Server và Bootstrap 5. Nó cung cấp các tính năng thiết yếu như theo dõi công việc và sự kiện, phân công người dùng, quản lý trạng thái, tích hợp lịch, trực quan hóa dashboard và thông báo real-time.",
      // Zein IDE
      zeinIDESubtitle: "trình soạn thảo code dành cho người mới học lập trình",
      zeinIDEDesc: (
        <>
          Zein IDE là một IDE được xây dựng sử dụng framework Eclipse Theia, chạy
          trên cả trình duyệt và máy tính. Nó cung cấp môi trường lập trình
          modular và có thể tùy chỉnh, đóng vai trò nền tảng cho các dự án như{" "}
          <Link
            to="/home/hutech-ide"
            className="underline font-semibold text-[var(--text-primary)] hover:opacity-80"
          >
            HUTECH IDE
          </Link>
          , được thiết kế riêng cho việc học tập và thực hành của sinh viên.
        </>
      ),
      zeinIDEDemoNotePrefix: "Lưu ý: Bạn cũng có thể xem trực tiếp trên",
      zeinIDEFeature1:
        "Soạn thảo code với syntax highlighting và gợi ý code cơ bản",
      zeinIDEFeature2: "Hỗ trợ nhiều ngôn ngữ lập trình: C/C++, Java và Python",
      zeinIDEFeature3:
        "Hiển thị thông báo lỗi và công cụ debug cơ bản để khắc phục sự cố",
      zeinIDEFeature4:
        "Chạy mượt mà trên cả phiên bản trình duyệt và ứng dụng desktop",
      zeinIDEFeature5: "Nhiều tùy chọn theme bao gồm chế độ tối và sáng",
      zeinIDEFeature6:
        "Tích hợp trợ lý AI hỗ trợ người học định hướng cách viết code và gợi ý giải quyết vấn đề mà không sinh code trực tiếp.",
      zeinIDESummary:
        "Zein IDE là một IDE modular, có thể tùy chỉnh xây dựng trên Eclipse Theia, chạy trên cả trình duyệt và desktop. Nó hỗ trợ C/C++, Java và Python với syntax highlighting, hiển thị lỗi, debug, tùy chọn theme và trợ lý AI hướng dẫn lập trình, đồng thời là nền tảng cho HUTECH IDE.",
      // HUTECH IDE
      hutechIDESubtitle:
        "Nền tảng IDE chuyên biệt cho sinh viên HUTECH thực hành lập trình",
      hutechIDEDesc:
        "HUTECH IDE là phiên bản tùy chỉnh của dự án Zein IDE, được phát triển dành cho sinh viên Đại học HUTECH. Nó cung cấp môi trường lập trình trực tuyến nơi sinh viên có thể thực hành code, hoàn thành bài tập và nhận phản hồi ngay lập tức để hỗ trợ trải nghiệm học tập.",
      hutechIDESummary:
        "HUTECH IDE cung cấp môi trường lập trình đơn giản với syntax highlighting, gợi ý code và tính năng báo lỗi. Nó hỗ trợ C/C++, Java và Python, cho phép người dùng viết và test code hiệu quả. Nền tảng cũng bao gồm công cụ debug cơ bản và cung cấp cả theme tối và sáng. Nó có sẵn trên cả phiên bản web và desktop để sử dụng linh hoạt.",
    },
    ja: {
      //Navbar
      home: "ホーム",
      projects: "プロジェクト",
      blog: "ブログ",
      contact: "お問い合わせ",

      // Intro
      helloIm: "こんにちは！私は",
      myname: "TRAN TRONG TAN",
      location:
        "2004年、ベトナム・ベンチェ出身 | HUTECH大学（2022 - 現在）",
      introDescription: (
        <>
          <a
            href="https://askly.forum/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:underline text-pink-600 transition-colors"
          >
            askly
          </a>{" "}
          の開発者・{" "}
          <a
            href="https://warmdrobe.rookwork.asia/"
            target="_blank"
            rel="noreferrer"
            className="font-semibold hover:underline text-pink-600 transition-colors"
          >
            Rookwork
          </a>{" "}
          の共同開発者。新卒のソフトウェアエンジニアで、Linux もけっこう好きです。
        </>
      ),
      goToGithub: "GitHubへ",
      downloadCV: "履歴書をダウンロード",
      connect: "つながる",
      // About Me
      abProjects: "プロジェクト",
      abAwards: "受賞・コンテスト",
      abCertificates: "資格",
      // Tech
      technologies: "技術スタック",
      // Projects
      myProjects: "プロジェクト一覧",
      rookworkShortDesc:
        "タスク・タイムライン・カレンダーを統合したチーム管理ワークスペース（Web & Desktop）",
      apiForPicSocialWebApp: "PicSocial Webアプリ向け REST API",
      forStudentTeamWork: "学生チーム向けコラボレーションツール",
      forStudentLearnCode: "プログラミング初学者向け IDE",
      viewDetails: "詳細を見る",
      //blog
      myBlog: "ブログ",
      viewAllPosts: "すべて見る",
      readMore: "続きを読む",
      // Contact
      getInTouch: "お問い合わせ",
      contactDescription:
        "ご連絡の際は、下のフォームまたはメールからお気軽にどうぞ。確認次第お返事いたします。",
      contactMe: "送信する",
      // Project Pages
      backToHome: "ホーム",
      overview: "概要",
      techStack: "技術スタック",
      keyFeatures: "主な機能",
      technologiesUsed: "使用技術",
      overallSummary: "まとめ",
      tryLiveDemo: "ライブデモ",
      viewSourceCode: "ソースコード",
      // Rookwork
      rookworkSubtitle:
        "タスク管理・タイムライン・カレンダー・リアルタイム連携をひとつにまとめたワークスペース",
      rookworkDesc:
        "Rookwork は Warmdrobe チームと共同開発したプロジェクト・チーム管理プラットフォームで、Project Lead & Software Engineer を担当しています。Spring Boot 4 (Java 21)、PostgreSQL、React 19 + Electron で構築し、カンバンボード、リスト表示、依存関係付きガントチャート、カレンダー、作業ログ、リアルタイム通知を Web とデスクトップの両方で提供します。",
      rookworkFeature1:
        "マルチビュー対応：ドラッグ＆ドロップのカンバンボード、リスト表示、依存関係付きガントタイムライン、カレンダー、概要ダッシュボード",
      rookworkFeature2:
        "柔軟なワークフロー：動的プロジェクトステータス、状態遷移ルール、カスタム Issue 種別、サブタスク、複数担当者割り当て",
      rookworkFeature3:
        "リアルタイム連携：WebSocket 通知、アクティビティ履歴、作業ログ、リアクション付きリッチテキストコメント（TipTap）",
      rookworkFeature4:
        "AWS クラウド基盤：添付ファイル保存に AWS S3、招待・OTP メールに AWS SES、秘密情報管理に Secrets Manager を採用",
      rookworkFeature5:
        "実践的なセキュリティ：Spring Security + JWT（リフレッシュトークン）、Google ログイン、試行回数制限付き OTP、Bucket4j レート制限、Jsoup / DOMPurify による XSS 対策",
      rookworkFeature6:
        "クロスプラットフォーム：React 19 + TypeScript + TailwindCSS v4 を Electron デスクトップ版と同時提供、26本の Flyway マイグレーションで DB を管理",
      rookworkSummary:
        "Rookwork はシンプルで集中できるチーム開発を目指して開発したプロダクトです。バックエンドは Spring Boot 4 + PostgreSQL + Flyway + AWS S3/SES + WebSocket で堅牢に構築し、フロントエンドは React 19 + TypeScript でブラウザと Electron デスクトップの両方に対応しています。",
      rookworkStatusNote:
        "※現在サーバーは一時停止中ですが、再デプロイを計画しています。",
      // Zein Team Planner
      zeinTeamPlannerSubtitle: "学生チーム向けの総合プロジェクト管理ツール",
      zeinTeamPlannerDesc:
        "Zein Team Planner は学生チーム向けに設計されたプロジェクト管理プラットフォームです。基礎を学び終えて最初に完成させた Web アプリのためバックエンドに注力しており、HTML/CSS の画面は AI 生成が中心です（少し AI っぽさがあります）。それでも多くのことを学べた大切な初作品なので、記録として残しています。",
      zeinTeamPlannerFeature1: "タスク（Tasks）とイベント予定（Events）の管理",
      zeinTeamPlannerFeature2: "各タスクへの担当者割り当て",
      zeinTeamPlannerFeature3: "タスク状態の分類・表示（Todo / In Progress / Done）",
      zeinTeamPlannerFeature4: "期限と作成日の管理",
      zeinTeamPlannerFeature5: "カレンダービューでタスク・イベントを追跡",
      zeinTeamPlannerFeature6: "グラフと詳細インサイトを備えたダッシュボード",
      zeinTeamPlannerFeature7: "操作やアクティビティごとの通知機能",
      zeinTeamPlannerSummary:
        "ASP.NET Core、Entity Framework、SQL Server、Bootstrap 5 で構築したタスク・イベント管理 Web アプリです。担当割り当て、ステータス管理、カレンダー統合、ダッシュボード可視化、リアルタイム通知を備えています。",
      // Zein IDE
      zeinIDESubtitle: "プログラミング初学者向けコードエディタ",
      zeinIDEDesc: (
        <>
          Zein IDE は Eclipse Theia フレームワークで構築された、ブラウザとデスクトップ両対応の IDE です。拡張性が高くカスタマイズ可能な開発環境を提供し、学生向けに調整された{" "}
          <Link
            to="/home/hutech-ide"
            className="underline font-semibold text-[var(--text-primary)] hover:opacity-80"
          >
            HUTECH IDE
          </Link>{" "}
          の基盤にもなっています。
        </>
      ),
      zeinIDEDemoNotePrefix: "※このデモは以下から直接視聴することもできます：",
      zeinIDEFeature1: "シンタックスハイライトと基本的なコード補完",
      zeinIDEFeature2: "複数言語に対応：C/C++、Java、Python",
      zeinIDEFeature3: "エラー表示と基本的なデバッグツールを搭載",
      zeinIDEFeature4: "ブラウザ版・デスクトップ版の両方で動作",
      zeinIDEFeature5: "ダーク／ライトなどの複数テーマに対応",
      zeinIDEFeature6:
        "コードを直接生成せず、考え方や問題解決のヒントを提示する AI アシスタントを統合",
      zeinIDESummary:
        "Zein IDE は Eclipse Theia をベースにしたブラウザ／デスクトップ対応のモジュラー IDE です。C/C++・Java・Python に対応し、シンタックスハイライト、エラー表示、デバッグ、テーマ切り替え、AI 学習サポートを備え、HUTECH IDE の土台となっています。",
      // HUTECH IDE
      hutechIDESubtitle:
        "HUTECH 大学の学生向けに特化したコーディング実習用 IDE",
      hutechIDEDesc:
        "HUTECH IDE は Zein IDE をベースに HUTECH 大学の学生向けにカスタマイズしたプラットフォームです。演習や課題に取り組みながらフィードバックを受け取れる学習環境を提供します。",
      hutechIDESummary:
        "シンタックスハイライト、コード補完、エラー表示を備えたシンプルな開発環境で、C/C++・Java・Python の作成とテストを行えます。基本デバッグ機能やダーク／ライトテーマを備え、Web 版とデスクトップ版の両方で利用可能です。",
    },
  };

  const t = translations[language] || translations.en;

  const navigateToBlog = (blogSlug) => {
    navigate(`/blog/${blogSlug}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        theme,
        isDark: theme === "dark",
        toggleTheme,
        snowEnabled,
        toggleSnow,
        t,
        navigate: navigateToBlog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
