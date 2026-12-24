-- ============================================================================
-- RAZY Portfolio — seed data (real content only; no fake users, no blog posts)
-- Idempotent: safe to re-run. Apply AFTER both migrations.
-- ============================================================================

-- Projects (28)
insert into public.projects (slug, title, category, description, live_url, featured, sort_order, status) values
  ('jac-result-update', 'JAC Result Update', 'Client Project', 'Result-update website built for a client, helping students check JAC board results quickly.', 'https://jacresultupdate.vercel.app', true, 1, 'published'),
  ('rishi-os', 'RISHI.OS', 'Client Portfolio', 'OS-style interactive portfolio website built for a client.', 'https://rishisingh.indevs.in', true, 2, 'published'),
  ('razy-website', 'RAZY Website', 'Brand Website', 'Official RAZY brand website with services, portfolio and legal pages.', 'https://razy.isroot.in', true, 3, 'published'),
  ('bark-and-brew-demo', 'Bark and Brew Dogs Cafe', 'Client Demo', 'Demo website for a Ranchi dog cafe client.', 'https://bark-and-brew-demo.pages.dev', true, 4, 'published'),
  ('evil-mind-production', 'EVIL MIND PRODUCTION', 'Brand Website', 'Parent brand website for EVIL MIND PRODUCTION.', 'https://evil-mind-production.pages.dev', true, 5, 'published'),
  ('razy-anime-web', 'RAZY Anime Web', 'Web App', 'Legal anime discovery web app.', 'https://razy-anime.pages.dev', true, 6, 'published'),
  ('hair-studio-demo', 'Hair Studio Demo', 'Demo Website', 'Demo website for a hair studio business.', 'https://hair-studio-demo-2hs.pages.dev', false, 7, 'published'),
  ('razy-chat', 'RAZY CHAT', 'Chat App', 'Real-time chat application under the RAZY brand.', null, false, 8, 'published'),
  ('chat-bit', 'CHAT BIT', 'Chat App', 'Lightweight chat application.', null, false, 9, 'published'),
  ('razy-arrow-puzzle', 'RAZY Arrow Puzzle', 'Game', 'Arrow puzzle game built for the browser.', null, false, 10, 'published'),
  ('safe-me', 'SAFE ME', 'Mobile App', 'Personal safety mobile application concept.', null, false, 11, 'published'),
  ('idialer', 'iDialer / DIALERy', 'Android App', 'Android dialer application.', null, false, 12, 'published'),
  ('evil-privet', 'evil: privet &', 'Mobile App', 'Private messaging mobile app experiment.', null, false, 13, 'published'),
  ('razy-ott', 'RAZY OTT', 'Platform', 'OTT streaming platform concept under RAZY.', null, false, 14, 'published'),
  ('raymovies', 'RayMovies', 'Platform', 'Movie discovery platform concept.', null, false, 15, 'published'),
  ('prime-store', 'PRIME STORE', 'E-commerce', 'E-commerce storefront build.', null, false, 16, 'published'),
  ('prime-apk', 'PRIME APK', 'Android App', 'Android app distribution concept.', null, false, 17, 'published'),
  ('playix', 'PLAYIX', 'Platform', 'Gaming platform concept.', null, false, 18, 'published'),
  ('razy-api-demo', 'RAZY API Demo App', 'Web App', 'Demo app showcasing RAZY API integration.', null, false, 19, 'published'),
  ('automation-system', 'Automation System', 'Dashboard', 'Automation control-panel dashboard.', null, false, 20, 'published'),
  ('whatsapp-chatbot-simulator', 'WhatsApp Automation Chat Bot', 'Chatbot', 'WhatsApp chatbot simulator (demo, not connected to a live number).', null, false, 21, 'published'),
  ('razy-website-chatbot', 'RAZY Website Chatbot', 'Chatbot', 'Chatbot widget for the RAZY website.', null, false, 22, 'published'),
  ('avatar-coaching-demo', 'Avatar Coaching Demo', 'Demo Website', 'Demo website for a coaching institute.', null, false, 23, 'published'),
  ('raunaq-saree-demo', 'RAUNAQ Saree Brand Demo', 'Demo Website', 'Demo website for a saree brand.', null, false, 24, 'published'),
  ('razy-music-search', 'RAZY Music Search', 'Web App', 'Music search web application.', null, false, 25, 'published'),
  ('razy-admin-panel', 'RAZY Admin Panel', 'Dashboard', 'Private admin panel for managing RAZY leads, projects and prices.', null, false, 26, 'published'),
  ('razy-app-store', 'RAZY App Store', 'Platform', 'App store platform concept under RAZY.', null, false, 27, 'published'),
  ('notes-application', 'Notes Application', 'Web App', 'Notes web application with create, edit and organise features.', null, false, 28, 'published')
on conflict (slug) do update set
  title = excluded.title, category = excluded.category,
  description = excluded.description, live_url = excluded.live_url,
  featured = excluded.featured, sort_order = excluded.sort_order,
  status = excluded.status;

-- Skills
insert into public.skills (category, name, sort_order) values
  ('Frontend', 'HTML', 1),
  ('Frontend', 'CSS', 2),
  ('Frontend', 'JavaScript', 3),
  ('Frontend', 'TypeScript', 4),
  ('Frontend', 'React', 5),
  ('Frontend', 'Next.js', 6),
  ('Frontend', 'Vue', 7),
  ('Frontend', 'Angular', 8),
  ('Frontend', 'Tailwind CSS', 9),
  ('Frontend', 'Bootstrap', 10),
  ('Frontend', 'GSAP', 11),
  ('Frontend', 'Three.js', 12),
  ('Backend', 'Node.js', 13),
  ('Backend', 'Express', 14),
  ('Backend', 'Python', 15),
  ('Backend', 'Django', 16),
  ('Backend', 'PHP', 17),
  ('Backend', 'Laravel', 18),
  ('Backend', 'Java', 19),
  ('Backend', 'REST API', 20),
  ('Mobile', 'Android / Kotlin', 21),
  ('Mobile', 'Flutter', 22),
  ('Mobile', 'React Native', 23),
  ('Database & Cloud', 'Firebase', 24),
  ('Database & Cloud', 'Supabase', 25),
  ('Database & Cloud', 'MongoDB', 26),
  ('Database & Cloud', 'MySQL', 27),
  ('Database & Cloud', 'PostgreSQL', 28),
  ('Database & Cloud', 'SQLite', 29),
  ('Database & Cloud', 'Vercel', 30),
  ('Database & Cloud', 'Netlify', 31),
  ('Database & Cloud', 'Docker', 32),
  ('CMS & Commerce', 'WordPress', 33),
  ('CMS & Commerce', 'Shopify', 34),
  ('Design', 'Figma', 35),
  ('Design', 'Canva', 36),
  ('Design', 'Photoshop', 37),
  ('Design', 'Illustrator', 38),
  ('Design', 'UI/UX Design', 39),
  ('Design', 'Logo Design', 40),
  ('Design', 'Branding', 41),
  ('Video & Marketing', 'Video Editing', 42),
  ('Video & Marketing', 'CapCut', 43),
  ('Video & Marketing', 'Premiere Pro', 44),
  ('Video & Marketing', 'SEO', 45),
  ('Video & Marketing', 'Social Media', 46),
  ('Video & Marketing', 'AI Tools', 47),
  ('Tools', 'Git / GitHub', 48),
  ('Tools', 'VS Code', 49),
  ('Tools', 'Android Studio', 50),
  ('Tools', 'Postman', 51)
on conflict (category, name) do update set sort_order = excluded.sort_order;

-- Experience (guarded insert: no natural unique key)
insert into public.experience (title, organization, location, start_date, end_date, is_current, description, sort_order)
select 'Founder & Full Stack Developer', 'RAZY (RISHII STUDIOS)', 'Ranchi, Jharkhand, India / Remote',
       date '2025-01-01', null, true,
       'Building websites, web apps, Android apps and brand design for clients under the RAZY brand.',
       1
where not exists (
  select 1 from public.experience
  where title = 'Founder & Full Stack Developer' and organization = 'RAZY (RISHII STUDIOS)'
);

-- Education (school name intentionally not disclosed)
insert into public.education (institution, qualification, field, start_year, end_year, description, sort_order)
select 'Not disclosed', 'Class 12 (JAC)', 'Arts — English Core, Hindi Elective, History, Geography, Economics',
       null, 2027, 'Appearing in 2027 (Jharkhand Academic Council).', 1
where not exists (select 1 from public.education where qualification = 'Class 12 (JAC)');

insert into public.education (institution, qualification, field, start_year, end_year, description, sort_order)
select 'Not disclosed', 'Class 10 (JAC)', null, null, 2025,
       'Completed in 2025 (Jharkhand Academic Council).', 2
where not exists (select 1 from public.education where qualification = 'Class 10 (JAC)');

-- Services (factual pricing)
insert into public.services (slug, title, description, price_label, sort_order, is_active) values
  ('single-page-website', 'Single-Page Website',
   'One-page premium, mobile-first website with a contact section and basic SEO.', '₹5,999', 1, true),
  ('website-with-admin-panel', 'Website with Admin Panel',
   'Multi-section website with an admin panel to manage content.', '₹12,999', 2, true),
  ('full-stack-saas', 'Full-Stack SaaS (A-to-Z)',
   'Complete product: frontend, backend, database, auth and admin. Scope confirmed first; final price depends on features.', '₹25,000+', 3, true)
on conflict (slug) do update set
  title = excluded.title, description = excluded.description,
  price_label = excluded.price_label, sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- Public settings (readable by anyone via RLS; never store secrets here)
insert into public.settings (key, value) values
  ('public.site_name', '"RAZY — Rishi Singh"'::jsonb),
  ('public.owner_name', '"Rishi Singh"'::jsonb),
  ('public.brand', '"RAZY"'::jsonb),
  ('public.studio', '"RISHII STUDIOS"'::jsonb),
  ('public.tagline', '"Full Stack Developer | Product & Brand Designer"'::jsonb),
  ('public.location', '"Ranchi, Jharkhand, India"'::jsonb),
  ('public.contact_email', '"officialrishiistudios@gmail.com"'::jsonb),
  ('public.site_url', '"https://razy.isroot.in"'::jsonb)
on conflict (key) do update set value = excluded.value;
