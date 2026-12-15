import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Giới thiệu bản thân | Phan Trọng Huy - Backend Developer",
  description:
    "Hồ sơ kỹ thuật chuyên sâu về Backend Architecture, .NET 10, Go, PostgreSQL, DDD và Modular Monolith của Phan Trọng Huy.",
};

const EDUCATION = {
  school: "Đại học Công nghệ TP.HCM (HUTECH)",
  degree: "Kỹ sư Công nghệ Thông tin",
  period: "08/2021 - 01/2026 (Đã tốt nghiệp)",
  gpa: "3.2 / 4.0",
  description:
    "Nền tảng đào tạo chính quy về Khoa học Máy tính, Cấu trúc dữ liệu & Giải thuật, Hệ quản trị cơ sở dữ liệu, Kiến trúc hệ thống phân tán và Kỹ thuật phần mềm.",
};

const CORE_PILLARS = [
  {
    icon: "🏛️",
    title: "Kiến trúc & DDD",
    desc: "Modular Monolith, Clean Architecture, mô hình CQRS kết hợp Source-generated Mediator và ASP.NET Core Minimal APIs tối ưu hiệu năng.",
  },
  {
    icon: "⚡",
    title: "Database & Hiệu năng",
    desc: "Làm chủ PostgreSQL, SQL Server, MongoDB; phân tích EXPLAIN ANALYZE, tối ưu chỉ mục (Index tuning), ETL Data Migration và Redis cache.",
  },
  {
    icon: "🔌",
    title: "API & Tích hợp Doanh nghiệp",
    desc: "RESTful API, xác thực OpenIddict/JWT & SSO, phân quyền Granular RBAC & Dynamic Data Scope; tích hợp ERP/SAP, CDP, Data Warehouse, IoT và SignalR/FCM realtime.",
  },
];

const EXPERIENCES = [
  {
    role: "Backend Developer",
    company: "Công ty Cổ phần Mebisoft (Mebisoft Joint Stock Company)",
    location: "TP. Hồ Chí Minh",
    period: "11/2025 - Hiện tại",
    description:
      "Kỹ sư Backend nòng cốt phụ trách thiết kế kiến trúc, xây dựng logic nghiệp vụ lõi, tích hợp hệ thống doanh nghiệp và tối ưu hóa hiệu năng trên nền .NET 10, ASP.NET Core và PostgreSQL.",
    highlights: [
      "MebiCore Modular DSS — CRM Core, Customer 360 & Bảo mật phân quyền (modular-dss): Thiết kế & phát triển lõi hệ thống Decision Support System & Enterprise CRM gồm Customer 360 / 360 Lite, Leads, Opportunities/Deals, Accounts, Contacts, Orders, Warranties, Activities, SLA Engine, Round-Robin Routing và Forecast/Coverage Dashboard. Xây dựng cơ chế xác thực & phân quyền với OpenIddict (OAuth 2.0/OIDC), JWT, Microsoft Entra ID SSO (đồng bộ Microsoft Graph), Granular RBAC kết hợp Dynamic Data Scope theo cấu trúc tổ chức (Business Unit hierarchy, Branch/Department, Subordinate tree) và hệ thống ghi vết lịch sử thay đổi (Entity & Call Audit History).",
      "MebiCore Modular DSS — Marketing Automation, Call Center & Tích hợp (modular-dss): Xây dựng Marketing Workflow Engine (xử lý concurrency/idempotency, behavior wait-timeout, controlled loop, email event tracking & unsubscriber auto-exit), Dynamic Customer Segmentation và pipeline làm sạch/chống trùng lặp dữ liệu (Raw/Clean classification 2 chiều, smart deduplication, loại bỏ điểm nghẽn O(N²)). Tham gia di trú các phân hệ Call Center từ Python sang .NET 10, xây dựng đồng bộ & đối soát cuộc gọi VoIP/Omnichannel (idempotency & batch retry); tích hợp AI Playbook, đồng bộ hành vi khách hàng (CDP), Data Warehouse feeds, ERP/SAP và thông báo thời gian thực đa kênh (SignalR & Firebase Cloud Messaging).",
      "E-Commerce & Ecosystem Platform (modular-eco): Xây dựng các module lõi bao gồm Ordering, Inventory, Basket, Product, Promotion, Reward, Store. Tối ưu hoá truy vấn cơ sở dữ liệu lớn (PostgreSQL & MongoDB), chuẩn hoá quy trình xử lý đơn hàng và thanh toán (Ordering & Checkout), quản lý trạng thái tồn kho và tối ưu hoá hiệu năng các API thống kê đơn hàng người dùng (User Order Statistics).",
      "MebiCore ERP & HR Attendance API (backend-api): Phát triển module đồng bộ tự động dữ liệu chấm công từ thiết bị phần cứng (Hardware Attendance Device Sync), quản lý hồ sơ nhân viên, quy trình công việc (Process tasks & Log work) và quan hệ khách hàng đối tác.",
      "Kiến trúc, ETL Data Migration & Chất lượng phần mềm: Áp dụng CQRS với Source-generated Mediator giảm thiểu overhead runtime, chuyển đổi hệ thống API từ MVC Controllers sang ASP.NET Core Minimal APIs và chuẩn hoá SharedKernel. Phát triển pipeline di trú dữ liệu doanh nghiệp đa pha (MigrationTool) đồng bộ từ Legacy SQL Server, ERP/SAP và Excel sang PostgreSQL với PostgreSQL Advisory Lock, Dry-Run và Incremental Sync Ledger; duy trì chất lượng mã nguồn với Automated Unit & Integration Testing (xUnit, Moq, FluentAssertions, PostgreSQL fixtures).",
    ],
    tech: [
      "C#",
      ".NET 10",
      "ASP.NET Core / Minimal APIs",
      "EF Core & Dapper",
      "PostgreSQL",
      "SQL Server",
      "MongoDB",
      "Redis",
      "OpenIddict / OAuth 2.0",
      "Microsoft Entra ID SSO",
      "SignalR & FCM",
      "Modular Monolith",
      "Clean Architecture",
      "CQRS / Source-gen Mediator",
      "Domain-Driven Design (DDD)",
      "xUnit / Moq",
      "Docker",
    ],
  },
  {
    role: "Web Developer Intern (.NET Fullstack)",
    company:
      "Công ty TNHH Công nghệ Số Triết Đạo (Viet Tri Dao Digital Technology Co., Ltd.)",
    location: "Đà Nẵng",
    period: "06/2025 - 08/2025",
    description:
      "Tham gia phát triển dự án mô phỏng nghiệp vụ điều tra hình sự theo tiêu chuẩn workflow phần mềm tại Mỹ. Nghiên cứu tài liệu kỹ thuật hoàn toàn bằng tiếng Anh, phân tích yêu cầu, thiết kế cơ sở dữ liệu, xây dựng RESTful API và giao diện người dùng.",
    highlights: [],
    tech: ["C#", "ASP.NET", "Entity Framework", "ReactJS", "SQL Server"],
  },
];

const SKILLS = [
  {
    category: "Ngôn ngữ lập trình",
    items: ["C# (.NET 10 / 9)", "Go (Golang)", "Dart", "TypeScript", "SQL"],
  },
  {
    category: "Kiến trúc & Thiết kế Backend",
    items: [
      "Modular Monolith",
      "Clean Architecture",
      "Domain-Driven Design (DDD)",
      "CQRS & Source-generated Mediator",
      "RESTful API & ASP.NET Core Minimal APIs",
      "OpenIddict (OAuth 2.0/OIDC), JWT & Entra ID SSO",
      "Granular RBAC, Dynamic Data Scope & Audit History",
      "Workflow Engine & Event-driven Design",
    ],
  },
  {
    category: "Backend Frameworks & Runtime",
    items: [
      "ASP.NET Core Web API / Minimal APIs",
      "Entity Framework Core & Dapper",
      "xUnit, Moq & Integration Testing",
      "Gin Gonic (Go)",
      "GORM",
      "Node.js (Express)",
    ],
  },
  {
    category: "Cơ sở dữ liệu & Caching",
    items: [
      "PostgreSQL (Indexing, JSONB, Advisory Lock, Query Tuning)",
      "SQL Server (T-SQL, Stored Procedures)",
      "MongoDB (Document Aggregation)",
      "Redis (Multi-tier Caching, Distributed Lock)",
      "ETL Data Migration & Schema Versioning",
    ],
  },
  {
    category: "Tích hợp & DevOps",
    items: [
      "Tích hợp hệ thống doanh nghiệp (ERP/SAP, CDP, Data Warehouse, VoIP)",
      "SignalR (Real-time WebSockets) & Firebase (FCM)",
      "Hardware IoT / Device Sync",
      "Docker & Docker Compose",
      "GitLab CI/CD & GitHub Actions",
      "Swagger & Scalar API Documentation",
    ],
  },
  {
    category: "Kỹ năng mềm & Quản trị",
    items: [
      "Phân tích kiến trúc & Giải quyết vấn đề (Problem Solving)",
      "Quản lý dự án (Project Management)",
      "Lãnh đạo nhóm kỹ thuật (Technical Team Leader)",
      "Giao tiếp & Làm việc nhóm",
    ],
  },
];

const PROJECTS = [
  {
    title:
      "MebiCore Modular DSS — Enterprise CRM & Unified Call Center",
    role: "Backend Developer",
    period: "2026 - Hiện tại",
    description:
      "Nền tảng Decision Support System hợp nhất Enterprise CRM (Customer 360, Leads, Opportunities, Accounts, Marketing Workflow & Segmentation, Raw Data Deduplication), Unified Call Center (di trú từ Python sang .NET 10) và AI Playbook. Kiến trúc Modular Monolith chuẩn Clean Architecture & DDD trên .NET 10, ASP.NET Core Minimal APIs, Source-generated Mediator và PostgreSQL; bảo mật OpenIddict/JWT, Microsoft Entra ID SSO, Granular RBAC & Dynamic Data Scope đa cấp, ETL Migration Pipeline từ Legacy SQL Server/ERP và hệ thống Automated Testing với xUnit.",
    tech: [
      ".NET 10",
      "C#",
      "Minimal APIs",
      "PostgreSQL",
      "EF Core / Dapper",
      "OpenIddict / SSO",
      "Modular Monolith",
      "CQRS",
      "SignalR / FCM",
      "xUnit",
    ],
    link: "",
  },
  {
    title: "Personal Blog & Content Management Engine",
    role: "Tác giả / Fullstack Developer",
    period: "2026 - Hiện tại",
    description:
      "Hệ thống blog cá nhân và CMS toàn diện với kiến trúc Monorepo. Backend xây dựng bằng Go Gin tối ưu I/O đa luồng, frontend Next.js 16 render tốc độ cao và PostgreSQL lưu trữ dữ liệu.",
    tech: ["Go", "Gin", "PostgreSQL", "Next.js", "Docker", "Cloudinary"],
    link: "https://github.com/PthuyBlog-Hub/blog",
  },
  {
    title: "Hutech Classroom - Hệ thống Quản lý Lớp học Online",
    role: "Team Leader & Backend Developer",
    period: "03/2024 - 02/2025",
    description:
      "Hệ thống quản lý lớp học trực tuyến hỗ trợ sinh viên và giảng viên HUTECH theo dõi lịch học, bài tập và tài liệu học tập gồm website và mobile app. Phụ trách thiết kế RESTful API, tối ưu hiệu năng và bảo mật hệ thống. Dự án đã được triển khai thực tế tại trường HUTECH.",
    tech: [
      "C#",
      ".NET",
      "SQL Server",
      "Flutter",
      "Dart",
      "Firebase",
      "Bootstrap",
    ],
    link: "https://github.com/PTHuy03/HutechClassroom",
  },
  {
    title: "Online Comic Reading Website - Nền tảng Đọc Truyện",
    role: "Team Leader & Fullstack Developer",
    period: "02/2025 - 04/2025",
    description:
      "Website đọc truyện trực tuyến giao diện responsive, mượt mà. Xây dựng RESTful API quản lý nội dung truyện tranh. Frontend sử dụng Next.js hỗ trợ SSR tối ưu SEO và tốc độ tải, backend xử lý dữ liệu với MongoDB.",
    tech: ["Next.js", "Express.js", "MongoDB", "RESTful API"],
    link: "https://github.com/PTHuy03/WebDocTruyen-NextJS-ExpressJS",
  },
  {
    title: "Lucky House - Quản lý Phòng trọ & Thuê nhà",
    role: "Dự án cá nhân",
    period: "04/2025 - Hiện tại",
    description:
      "Hệ thống web hỗ trợ người dùng tìm kiếm và thuê nhà trọ nhanh chóng, tích hợp tính năng đặt phòng trực tuyến và thanh toán hoá đơn tiện lợi cho cả khách thuê và chủ nhà.",
    tech: ["ASP.NET", "C#", "MongoDB", "Bootstrap", "HTML/CSS"],
    link: "https://github.com/PTHuy03/ApartmentManagement",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-12">
      {/* Profile Header */}
      <section className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-6 sm:p-8 bg-white rounded-2xl border border-neutral-200/80 shadow-sm">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-neutral-200/80 shadow-md shrink-0 bg-neutral-100 ring-2 ring-blue-500/10">
          <img
            src="/avatar.jpg"
            alt="Phan Trọng Huy"
            className="w-full h-full object-cover object-[center_20%]"
          />
        </div>
        <div className="text-center sm:text-left space-y-2.5 flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              Phan Trọng Huy
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Backend Developer
            </span>
          </div>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Kỹ sư Công nghệ Thông tin tốt nghiệp HUTECH (01/2026), hiện là{" "}
            <strong>Backend Developer</strong>. Chuyên sâu về{" "}
            <strong>Kiến trúc phần mềm doanh nghiệp (.NET 10, Go)</strong>,
            thiết kế{" "}
            <strong>Modular Monolith / Clean Architecture / DDD</strong>, tối ưu
            truy vấn cơ sở dữ liệu lớn (
            <strong>PostgreSQL, SQL Server, MongoDB, Redis</strong>) và tích hợp
            hệ thống phân tán thời gian thực.
          </p>

          {/* Quick Contact & Links */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2 pt-1 text-xs text-neutral-600">
            <span className="flex items-center gap-1.5">
              📍 <span>TP. Hồ Chí Minh, Việt Nam</span>
            </span>
            <span className="flex items-center gap-1.5">
              📞{" "}
              <a
                href="tel:+84945427442"
                className="hover:text-neutral-900 font-medium"
              >
                +84 (0)945 427 442
              </a>
            </span>
            <span className="flex items-center gap-1.5">
              ✉️{" "}
              <a
                href="mailto:pthuy200307@gmail.com"
                className="text-blue-600 hover:underline font-medium"
              >
                pthuy200307@gmail.com
              </a>
            </span>
            <span className="flex items-center gap-1.5">
              💼{" "}
              <a
                href="https://www.linkedin.com/in/tronghuy0307/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-medium"
              >
                LinkedIn Profile
              </a>
            </span>
            <span className="flex items-center gap-1.5">
              🐙{" "}
              <a
                href="https://github.com/PTHuy03"
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-800 hover:text-black font-medium"
              >
                github.com/PTHuy03
              </a>
            </span>
          </div>
        </div>
      </section>

      {/* Backend Technical Philosophy */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          Định hướng & Năng lực Kỹ thuật Backend
        </h2>
        <div className="p-5 sm:p-6 bg-white rounded-2xl border border-neutral-200/80 space-y-4 shadow-sm">
          <p className="text-sm text-neutral-600 leading-relaxed">
            Tập trung chuyên sâu vào{" "}
            <strong>thiết kế kiến trúc hệ thống bền vững</strong>,{" "}
            <strong>tối ưu hoá truy vấn cơ sở dữ liệu</strong> và{" "}
            <strong>
              bảo đảm toàn vẹn dữ liệu trong môi trường xử lý đồng thời cao
              (High Concurrency)
            </strong>
            .
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CORE_PILLARS.map((pillar, pIdx) => (
              <div
                key={pIdx}
                className="p-4 rounded-xl bg-neutral-50/80 border border-neutral-200/60 flex flex-col justify-between space-y-2 hover:border-blue-200 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="text-xl">{pillar.icon}</div>
                  <h3 className="font-bold text-neutral-900 text-sm">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Work Experience Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          Kinh nghiệm làm việc chuyên sâu (Experience)
        </h2>
        <div className="space-y-6">
          {EXPERIENCES.map((exp, idx) => (
            <div
              key={idx}
              className="p-6 bg-white rounded-2xl border border-neutral-200/80 space-y-4 hover:border-neutral-300 transition-colors shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 border-b border-neutral-100 pb-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900">
                    {exp.role}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-blue-600 mt-0.5">
                    {exp.company}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    📍 {exp.location}
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-neutral-700 bg-neutral-100 px-3 py-1 rounded-lg w-fit shrink-0">
                  {exp.period}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {exp.description}
              </p>

              {exp.highlights && exp.highlights.length > 0 && (
                <div className="space-y-2 pt-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Trách nhiệm & Đóng góp kỹ thuật Backend:
                  </h4>
                  <ul className="space-y-2 text-xs sm:text-sm text-neutral-600 list-disc list-inside leading-relaxed pl-1">
                    {exp.highlights.map((hl, hIdx) => {
                      const colonIdx = hl.indexOf(":");
                      if (colonIdx === -1)
                        return (
                          <li key={hIdx} className="pl-1">
                            {hl}
                          </li>
                        );
                      return (
                        <li key={hIdx} className="pl-1">
                          <span className="font-semibold text-neutral-800">
                            {hl.slice(0, colonIdx)}:
                          </span>
                          <span>{hl.slice(colonIdx + 1)}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 pt-2">
                {exp.tech.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 text-xs font-mono rounded bg-blue-50 text-blue-700 border border-blue-100"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Education Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          Học vấn (Education)
        </h2>
        <div className="p-6 bg-white rounded-2xl border border-neutral-200/80 space-y-3 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <h3 className="text-base font-bold text-neutral-900">
              {EDUCATION.school}
            </h3>
            <span className="text-xs font-mono font-medium text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-lg w-fit">
              {EDUCATION.period}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs sm:text-sm text-neutral-600 font-medium">
            <span>Chuyên ngành: {EDUCATION.degree}</span>
            <span>•</span>
            <span className="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
              GPA: {EDUCATION.gpa}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed pt-1">
            {EDUCATION.description}
          </p>
        </div>
      </section>

      {/* Tech Stack & Skills */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          Bộ kỹ năng chuyên môn Backend
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SKILLS.map((grp) => (
            <div
              key={grp.category}
              className="p-5 bg-white rounded-2xl border border-neutral-200/80 space-y-2.5 shadow-sm"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                {grp.category}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {grp.items.map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 text-xs font-medium rounded-lg bg-neutral-100 text-neutral-800 hover:bg-neutral-200/70 transition-colors"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
          Dự án tiêu biểu (Projects)
        </h2>
        <div className="space-y-4">
          {PROJECTS.map((proj) => (
            <div
              key={proj.title}
              className="p-6 bg-white rounded-2xl border border-neutral-200/80 space-y-3 hover:border-blue-300 transition-colors shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-neutral-900">
                    {proj.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-neutral-500 mt-0.5">
                    <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      {proj.role}
                    </span>
                    <span>•</span>
                    <span>{proj.period}</span>
                  </div>
                </div>
                {proj.link ? (
                  <a
                    href={proj.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-blue-600 hover:underline shrink-0"
                  >
                    Xem GitHub ↗
                  </a>
                ) : (
                  <span className="text-xs font-medium text-neutral-400 italic shrink-0">
                    Enterprise Project
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {proj.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {proj.tech.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 text-xs font-mono rounded bg-blue-50 text-blue-700 border border-blue-100"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Get in Touch CTA */}
      <section className="p-8 bg-gradient-to-br from-neutral-900 to-neutral-800 text-white rounded-2xl text-center space-y-4 shadow-sm">
        <h2 className="text-xl sm:text-2xl font-bold">
          Kết nối & Hợp tác Kỹ thuật
        </h2>
        <p className="text-sm text-neutral-300 max-w-lg mx-auto leading-relaxed">
          Tôi luôn hào hứng trao đổi về các bài toán kiến trúc hệ thống backend,
          tối ưu hoá cơ sở dữ liệu hoặc cơ hội hợp tác phát triển sản phẩm công
          nghệ.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a
            href="mailto:pthuy200307@gmail.com"
            className="px-4 py-2.5 rounded-xl bg-white text-neutral-900 text-xs sm:text-sm font-semibold hover:bg-neutral-100 transition-colors"
          >
            ✉️ Gửi Email: pthuy200307@gmail.com
          </a>
          <a
            href="https://www.linkedin.com/in/tronghuy0307/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-semibold hover:bg-blue-500 transition-colors"
          >
            💼 Kết nối LinkedIn
          </a>
          <a
            href="https://github.com/PTHuy03"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-neutral-700/80 text-white text-xs sm:text-sm font-semibold hover:bg-neutral-700 transition-colors"
          >
            🐙 GitHub Profile
          </a>
          <Link
            href="/"
            className="px-4 py-2.5 rounded-xl border border-neutral-600 text-neutral-300 text-xs sm:text-sm font-medium hover:text-white hover:border-neutral-400 transition-colors"
          >
            ← Khám phá bài viết
          </Link>
        </div>
      </section>
    </div>
  );
}
