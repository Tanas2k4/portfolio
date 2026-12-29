export const HOME_DIR = "/home/tanas2k4";

const SEED_GUIDE_MD = `# Portfolio Terminal Guide (tanas2k4@fedora)

Chào mừng đến với shell ảo chạy trực tiếp trên trình duyệt!
Mặc định prompt ở chế độ Fedora cổ điển (chưa bật Oh My Posh).

## 1. Các lệnh Linux cơ bản
- \`pwd\`                  In thư mục hiện tại
- \`ls [-la] [dir]\`       Liệt kê file và thư mục
- \`cd [dir]\`             Di chuyển (\`~\`, \`..\`, \`-\`, đường dẫn tuyệt đối/tương đối)
- \`tree [dir]\`           Hiển thị cây thư mục
- \`nano <file>\`          Mở trình soạn thảo nano (file mặc định: chỉ xem)
- \`vim <file>\`           Mở trình soạn thảo vim (\`i\`, \`Esc\`, \`:w\`, \`:wq\`, \`:q!\`)
- \`cat <file>\`           Đọc nội dung file (gõ \`cat README.md\`)
- \`head [-n N] <file>\`   Xem N dòng đầu (mặc định 10)
- \`tail [-n N] <file>\`   Xem N dòng cuối (mặc định 10)
- \`mkdir [-p] <dir>\`     Tạo thư mục mới
- \`touch <file>\`         Tạo file trống
- \`echo "text" > file\`   Ghi đè vào file (\`>>\` để nối thêm)
- \`mv <src> <dst>\`       Đổi tên / di chuyển
- \`cp <src> <dst>\`       Sao chép file
- \`rm [-r|-rf] <target>\` Xóa file hoặc thư mục
- \`grep <text> <file>\`   Tìm chuỗi trong file
- \`find [keyword]\`       Tìm file/thư mục theo tên
- \`wc <file>\`            Đếm dòng / từ / ký tự
- \`man <cmd>\`            Xem hướng dẫn chi tiết cho từng lệnh
- \`history\`              Xem lịch sử lệnh đã gõ
- \`date\` / \`uname -a\` / \`hostname\` / \`id\`

## 2. Lệnh xem Portfolio
- \`whoami\`               Giới thiệu ngắn về Trần Trọng Tấn
- \`neofetch\`             Thông tin hệ thống kiểu Fedora
- \`career\`               Xem các cột mốc hành trình
- \`projects\`             Danh sách 5 dự án (kèm link mở trực tiếp)
- \`awards\`               Giải thưởng & chứng nhận
- \`stack\`                Công nghệ sử dụng
- \`contact\`              Thông tin liên hệ

## 3. Điều khiển giao diện & Easter Egg
- \`omp\`                  Xem & bật theme Oh My Posh (\`omp off\` để tắt)
- \`theme [dark|light]\`   Đổi chế độ sáng/tối (đèn đường & cây thông)
- \`snow [on|off]\`        Bật / tắt tuyết rơi toàn màn hình
- \`santa\`                Gọi ông già Noel xuất hiện trên banner
- \`music\`                Bật / tắt hộp nhạc Giáng sinh
- \`lang [en|vi|ja]\`      Đổi ngôn ngữ trang web

## 4. Phím tắt
- \`Ctrl + \\\`\`             Mở / đóng terminal
- \`Tab\`                  Tự hoàn thành tên lệnh hoặc file/thư mục
- \`↑ / ↓\`                Duyệt lại lịch sử lệnh
- \`Esc\`                  Đóng terminal

## Ví dụ thử nhanh
\`\`\`bash
tree
cat README.md
mkdir notes && cd notes
touch todo.txt
echo "Hire tanas2k4 for Backend!" > todo.txt
cat todo.txt
omp tokyonight
\`\`\`
`;

const SEED_README_MD = `# Trần Trọng Tấn (tanas2k4)

Recent Software Engineering graduate from **HUTECH University** (2022–2026), and quite into **Linux**.

- Creator of **askly**: https://askly.forum/
- Co-creator & Project Lead of **Rookwork**: https://warmdrobe.rookwork.asia/
- GitHub: https://github.com/Tanas2k4

Tip: run \`cat GUIDE.md\` for full terminal usage or \`cd projects && ls\`.
`;

export function createInitialFs() {
  const dir = (children = {}, readonly = false) => ({ type: "dir", children, readonly });
  const file = (content = "", readonly = true) => ({
    type: "file",
    content,
    readonly,
    mtime: new Date().toISOString(),
  });

  return dir(
    {
      home: dir(
        {
          tanas2k4: dir(
            {
              "GUIDE.md": file(SEED_GUIDE_MD, true),
              "README.md": file(SEED_README_MD, true),
              "awards.md": file(
                `# Awards & Contests

- Database Design Champion (2024)
- HDBank Hackathon (2024)
- HUTECH Individual Programming Contest (09/2024)
`,
                true
              ),
              "stack.md": file(
                `# Tech Stack

## Backend
- .NET / ASP.NET Core, Entity Framework Core, SignalR
- Spring Boot 4 (Java 21), Flyway, WebSocket

## Database
- PostgreSQL
- SQL Server

## Cloud & Security
- AWS S3, AWS SES, AWS Secrets Manager
- JWT + Refresh Tokens, OTP, Bucket4j rate limiting, Jsoup / DOMPurify

## Frontend & Desktop
- React 19, TypeScript, TailwindCSS v4, Electron 28, Eclipse Theia
`,
                true
              ),
              "contact.md": file(
                `# Contact

- Email: tt.tan25204@gmail.com
- Phone: +84 363 337 511
- GitHub: https://github.com/Tanas2k4
- LinkedIn: https://www.linkedin.com/in/t%E1%BA%A5n-tr%E1%BA%A7n-78b8b5379/
- Location: Thu Duc, Ho Chi Minh City, Vietnam
`,
                true
              ),
              career: dir(
                {
                  "2022-hutech.md": file(
                    `# 2022 · HUTECH University

- Started B.Eng. in Software Engineering at HUTECH University.
- Built core fundamentals in algorithms, OOP, and databases.
- Switched to Linux as daily driver.
`,
                    true
                  ),
                  "2024-first-ship.md": file(
                    `# 2024 · First Ship & Awards

- Shipped Zein Team Planner (first complete web app, ASP.NET Core + EF Core + SignalR).
- Database Design Champion 2024.
- HDBank Hackathon 2024.
- HUTECH Individual Programming Contest 09/2024.
`,
                    true
                  ),
                  "2025-ide-era.md": file(
                    `# 2025 · AWS & IDE Era

- Software Engineer Intern @ AWS.
- Built Zein IDE on Eclipse Theia & Electron (C/C++, Java, Python) with an AI learning assistant.
- Customized fork into HUTECH IDE for university students.
`,
                    true
                  ),
                  "2026-rookwork-askly.md": file(
                    `# 2026 · MebiSoft, Rookwork & askly

- QC/Tester Intern @ MebiSoft.
- Project Lead & co-creator of Rookwork (Spring Boot 4, PostgreSQL, Flyway, AWS, React 19, Electron).
- Creator of askly (https://askly.forum/).
- Graduated in Software Engineering (2022–2026) and quite into Linux.
`,
                    true
                  ),
                  "next.md": file(
                    `# Next Stop · Backend Engineer

- Open to Software Engineering roles (.NET / Spring Boot).
- Focused on clean API architecture, database performance, and reliable systems.
`,
                    true
                  ),
                },
                true
              ),
              projects: dir(
                {
                  "rookwork.md": file(
                    `# Rookwork

Unified team & project management workspace (Web & Desktop).
Role: Project Lead & Software Engineer (Warmdrobe team).
Stack: Spring Boot 4, Java 21, PostgreSQL, Flyway, WebSocket, JWT, AWS S3/SES, React 19, TypeScript, TailwindCSS v4, Electron 28.
Demo: https://warmdrobe.rookwork.asia/
Repo: https://github.com/warmdrobe/rookwork-backend-sb
Route: /home/rookwork
`,
                    true
                  ),
                  "picsocial-api.md": file(
                    `# PicSocial API

REST API backend for the PicSocial web application.
Stack: ASP.NET Core, SQL Server, EF Core, JWT.
Docs: https://tanas2k4.github.io/picsocial-api-docs/
`,
                    true
                  ),
                  "zein-team-planner.md": file(
                    `# Zein Team Planner

First complete web application — student team task & event management platform.
Stack: ASP.NET Core, Entity Framework, SQL Server, Bootstrap 5, SignalR.
Repo: https://github.com/Tanas2k4/ZEIN_TeamPlanner
Route: /home/zein-teamplanner
`,
                    true
                  ),
                  "zein-ide.md": file(
                    `# Zein IDE

Modular Web & Desktop IDE for programming beginners with AI learning assistant.
Stack: TypeScript, TailwindCSS, Node.js, Electron, Eclipse Theia.
Demo: https://www.youtube.com/watch?v=SQ1TVDpBqGw&t=5s
Route: /home/zein-ide
`,
                    true
                  ),
                  "hutech-ide.md": file(
                    `# HUTECH IDE

Customized fork of Zein IDE tailored for HUTECH University students.
Stack: TypeScript, TailwindCSS, Node.js, Electron, Eclipse Theia.
Route: /home/hutech-ide
`,
                    true
                  ),
                },
                true
              ),
            },
            false // ~/ itself is writable so users can create files/folders!
          ),
        },
        true
      ),
    },
    true
  );
}

export function resolvePath(cwd, target = "", prevDir = HOME_DIR) {
  if (!target || target === "~") return HOME_DIR;
  if (target === "-") return prevDir || HOME_DIR;

  let expanded = target;
  if (expanded.startsWith("~/")) {
    expanded = `${HOME_DIR}/${expanded.slice(2)}`;
  }

  const rawParts = expanded.startsWith("/")
    ? expanded.split("/")
    : `${cwd}/${expanded}`.split("/");

  const stack = [];
  for (const part of rawParts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return "/" + stack.join("/");
}

export function formatPromptPath(absPath) {
  if (absPath === HOME_DIR) return "~";
  if (absPath.startsWith(`${HOME_DIR}/`)) {
    return `~/${absPath.slice(HOME_DIR.length + 1)}`;
  }
  return absPath;
}

export function getNode(root, absPath) {
  if (absPath === "/") return root;
  const parts = absPath.split("/").filter(Boolean);
  let cur = root;
  for (const p of parts) {
    if (!cur || cur.type !== "dir" || !cur.children[p]) return null;
    cur = cur.children[p];
  }
  return cur;
}

export function splitParent(absPath) {
  const parts = absPath.split("/").filter(Boolean);
  const name = parts.pop();
  return {
    parentPath: "/" + parts.join("/"),
    name,
  };
}

export function cloneFs(node) {
  if (node.type === "file") {
    return { ...node };
  }
  const nextChildren = {};
  for (const [k, v] of Object.entries(node.children)) {
    nextChildren[k] = cloneFs(v);
  }
  return { type: "dir", children: nextChildren, readonly: !!node.readonly };
}

export function ensureDir(root, absPath) {
  const parts = absPath.split("/").filter(Boolean);
  let cur = root;
  for (const p of parts) {
    if (!cur.children[p]) {
      if (cur.readonly) return false;
      cur.children[p] = { type: "dir", children: {}, readonly: false };
    } else if (cur.children[p].type !== "dir") {
      return false;
    }
    cur = cur.children[p];
  }
  return true;
}

export function buildTreeLines(node, prefix = "") {
  if (!node || node.type !== "dir") return [];
  const entries = Object.keys(node.children).sort((a, b) => {
    const ad = node.children[a].type === "dir" ? 0 : 1;
    const bd = node.children[b].type === "dir" ? 0 : 1;
    return ad !== bd ? ad - bd : a.localeCompare(b);
  });

  const out = [];
  entries.forEach((name, idx) => {
    const isLast = idx === entries.length - 1;
    const connector = isLast ? "└── " : "├── ";
    const child = node.children[name];
    out.push({ text: `${prefix}${connector}${name}${child.type === "dir" ? "/" : ""}`, isDir: child.type === "dir" });
    if (child.type === "dir") {
      out.push(...buildTreeLines(child, prefix + (isLast ? "    " : "│   ")));
    }
  });
  return out;
}

export function findInFs(node, basePath, keyword) {
  const matches = [];
  if (!node || node.type !== "dir") return matches;
  const kw = (keyword || "").toLowerCase();
  for (const [name, child] of Object.entries(node.children)) {
    const full = basePath === "/" ? `/${name}` : `${basePath}/${name}`;
    if (!kw || name.toLowerCase().includes(kw)) {
      matches.push({ path: full, isDir: child.type === "dir" });
    }
    if (child.type === "dir") {
      matches.push(...findInFs(child, full, keyword));
    }
  }
  return matches;
}
