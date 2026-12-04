export const COMPANY_INFO = {
  name: "TECHLURA",
  tagline: "Innovating. Promoting. Transforming.",
  brandStatement:
    "Building Digital Solutions. Empowering Businesses. Developing Future Talent.",
  industry: "Information Technology & Digital Services",
  businessModel: "IT Services + Training & Internships",
  founder: {
    name: "Kaku Krishna Priya",
    title: "Founder – Techlura",
    bio: "Founder focused on technology, product development, innovation and building opportunities for aspiring developers. Leads the company's vision, technology direction and product development initiatives.",
  },
  headquarters: "Chennai, Tamil Nadu, India",
  teamSize: "12 Members",
  registration: "Udyam/MSME Registered",
  udyamNumber: "UDYAM-AP-08-0104793",
  aboutParagraphs: [
    "Techlura is an innovation-driven technology company focused on building digital products, providing IT solutions, empowering businesses and developing future-ready technical talent.",
    "Founded with the vision of connecting technology, creativity and practical learning, Techlura operates across two major business areas: technology services and skill development.",
    "Through its software development and AI initiatives, Techlura helps businesses transform ideas into digital solutions. Through its training and internship programs, the company helps students develop practical technical skills and gain experience working on projects.",
    "Techlura aims to create an environment where innovation meets execution, enabling businesses to grow and individuals to become confident technology professionals.",
  ],
  mission:
    "To deliver innovative technology solutions, support business growth and empower students with practical technical knowledge through real-world learning experiences.",
  vision:
    "To establish Techlura as a trusted technology and innovation company that builds impactful digital products, supports businesses and develops the next generation of technology professionals.",
  values: [
    {
      title: "Innovation",
      description: "Exploring better ideas and solutions.",
    },
    {
      title: "Quality",
      description: "Building reliable digital products.",
    },
    {
      title: "Collaboration",
      description: "Growing through teamwork.",
    },
    {
      title: "Learning",
      description: "Developing practical skills.",
    },
    {
      title: "Integrity",
      description: "Working with honesty and transparency.",
    },
    {
      title: "Growth",
      description: "Creating opportunities and impact.",
    },
  ],
  whoWeServe: [
    {
      title: "Startups",
      description: "MVPs, websites and digital products.",
    },
    {
      title: "Small Businesses",
      description: "Business websites and digital solutions.",
    },
    {
      title: "Established Companies",
      description: "Custom software and technology services.",
    },
    {
      title: "College Students",
      description: "Technical training and internships.",
    },
    {
      title: "Educational Institutions",
      description: "Technical events and workshops.",
    },
    {
      title: "Aspiring Developers",
      description: "Practical project-based learning.",
    },
  ],
  divisions: {
    technologyServices: {
      code: "Division 01",
      title: "TECHLURA TECHNOLOGY SERVICES",
      summary:
        "Building modern digital solutions for businesses, startups and organizations.",
      services: [
        "Website and web application development",
        "Full-stack software development",
        "Custom business management systems",
        "AI-powered applications and integrations",
        "E-commerce solutions",
        "Backend development and API integration",
        "UI/UX design and responsive interfaces",
        "Digital transformation solutions",
      ],
    },
    learningAndDevelopment: {
      code: "Division 02",
      title: "TECHLURA LEARNING & DEVELOPMENT",
      summary:
        "Helping students and aspiring developers build practical skills through structured learning and internship opportunities.",
      programs: [
        "Web Development",
        "Full Stack Development",
        "Python Programming",
        "Artificial Intelligence and Machine Learning",
        "UI/UX Design",
        "Practical project development",
        "Internship opportunities",
        "Technical workshops and learning activities",
      ],
    },
  },
  additionalActivities: {
    digitalMarketing: {
      title: "Digital Marketing & Brand Promotion",
      items: [
        "Social media management and promotion",
        "Brand awareness campaigns",
        "Digital content promotion",
        "Business and product promotion",
      ],
    },
    eventsCommunity: {
      title: "Events & Community Engagement",
      items: [
        "College technical events",
        "Hackathons and innovation activities",
        "Technical workshops",
        "Student engagement programs",
        "Institutional collaborations",
      ],
    },
  },
} as const;

export const INITIAL_INTERNSHIP_DURATIONS = [
  { duration_label: "15 Days", fee: 999, sort_order: 1 },
  { duration_label: "1 Month", fee: 1500, sort_order: 2 },
  { duration_label: "2 Months", fee: 2000, sort_order: 3 },
] as const;

export const INITIAL_INTERNSHIP_PROGRAMS = [
  {
    slug: "web-development",
    title: "Web Development",
    domain: "Frontend & Web Engineering",
    description:
      "Build responsive, accessible, production-ready websites and modern web interfaces through structured hands-on project work.",
    skills: ["HTML5", "CSS3", "JavaScript", "Responsive Design", "Git"],
  },
  {
    slug: "full-stack-development",
    title: "Full Stack Development",
    domain: "End-to-End Application Engineering",
    description:
      "Design and build complete web applications covering frontend UI, backend APIs, database modeling, and deployment workflows.",
    skills: ["React / Next.js", "TypeScript", "REST APIs", "PostgreSQL", "Auth"],
  },
  {
    slug: "python-development",
    title: "Python Development",
    domain: "Backend & Automation Engineering",
    description:
      "Develop clean Python applications, backend services, data processing utilities, and structured problem-solving projects.",
    skills: ["Python", "OOP", "APIs", "Data Handling", "Testing"],
  },
  {
    slug: "ai-machine-learning",
    title: "Artificial Intelligence & Machine Learning",
    domain: "Applied AI & ML",
    description:
      "Explore practical machine learning pipelines, model evaluation, and AI-powered application workflows through guided project execution.",
    skills: [
      "Python",
      "Supervised ML",
      "Data Preprocessing",
      "Model Evaluation",
      "AI Integration",
    ],
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    domain: "Product & Interface Design",
    description:
      "Learn user-centered design principles, wireframing, design systems, and responsive interface prototyping for digital products.",
    skills: [
      "User Flows",
      "Wireframing",
      "Design Systems",
      "Prototyping",
      "Usability",
    ],
  },
  {
    slug: "data-science",
    title: "Data Science",
    domain: "Analytics & Data Insights",
    description:
      "Work with real datasets to perform exploratory analysis, statistical reasoning, visualization, and actionable insight reporting.",
    skills: [
      "Python",
      "Data Cleaning",
      "Exploratory Analysis",
      "Visualization",
      "Reporting",
    ],
  },
] as const;
