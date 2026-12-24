export const profile = {
  name: "Rishi Singh", brand: "RAZY", studio: "RISHII STUDIOS",
  role: "Full Stack Developer | Product & Brand Designer",
  location: "Ranchi, Jharkhand, India", availability: "Remote worldwide",
  since: "Freelance / founder since 2025",
  email: "officialrishiistudios@gmail.com",
  summary: "I build websites, web apps, Android apps and brand identities for businesses that want a clear offer, fast pages and a direct way for customers to enquire.",
  socials: [
    { label: "Instagram", handle: "@razyofficiall", url: "https://instagram.com/razyofficiall" },
    { label: "GitHub", handle: "itsmerishisingh", url: "https://github.com/itsmerishisingh" },
    { label: "LinkedIn", handle: "rishi-singh-ray", url: "https://www.linkedin.com/in/rishi-singh-ray" },
  ],
  brands: [
    { name: "RAZY", note: "Main freelance brand — websites, apps and design." },
    { name: "RISHII STUDIOS", note: "Studio name behind the work." },
    { name: "EVIL MIND PRODUCTION", note: "Parent brand. Tagline: MINDS CREATE WORLDS." },
    { name: "EVILOCA", note: "Separate freelance identity." },
    { name: "SNIPORA", note: "Clipping channel — Business • More • Money." },
  ],
  education: [
    { title: "Class 12 Arts (JAC) — appearing", period: "Exam 2027", detail: "Subjects: English Core, Hindi Elective, History, Geography, Economics." },
    { title: "Class 10 (JAC) — completed", period: "2025", detail: "Completed secondary education." },
  ],
  experience: [
    { title: "Founder & Full Stack Developer — RAZY (RISHII STUDIOS)", period: "2025 – Present", detail: "Ranchi / Remote worldwide. Websites, web apps, Android apps, UI/UX and branding for clients and own products." },
  ],
  milestones: [
    "17+ projects built (own count) across websites, apps, games, chatbots and dashboards.",
    "Live production websites, including razy.isroot.in and client sites.",
    "Daily GitHub projects with releases.",
  ],
};
export type Profile = typeof profile;
