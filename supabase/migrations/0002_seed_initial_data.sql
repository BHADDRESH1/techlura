-- TECHLURA Initial Seed Data
-- Seeds default company settings, initial 6 internship programs, 3 duration/fee options each,
-- initial task stubs (admin uploads task PDFs), and initial website content sections.

INSERT INTO public.company_settings (
  id,
  upi_instructions,
  allowed_submission_extensions,
  max_submission_size_mb
)
VALUES (
  'default',
  'Scan the official Techlura UPI QR code using any UPI app, pay the exact program fee shown above, and submit your payment screenshot with UPI transaction/reference ID through the Google Form button below.',
  ARRAY['pdf', 'zip', 'docx', 'pptx'],
  25
)
ON CONFLICT (id) DO NOTHING;

-- Seed 6 Initial Internship Programs
INSERT INTO public.internship_programs (slug, title, description, domain, skills, is_published)
VALUES
  (
    'web-development',
    'Web Development',
    'Build responsive, accessible, production-ready websites and modern web interfaces through structured hands-on project work.',
    'Frontend & Web Engineering',
    ARRAY['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'Git'],
    true
  ),
  (
    'full-stack-development',
    'Full Stack Development',
    'Design and build complete web applications covering frontend UI, backend APIs, database modeling, and deployment workflows.',
    'End-to-End Application Engineering',
    ARRAY['React / Next.js', 'TypeScript', 'REST APIs', 'PostgreSQL', 'Auth'],
    true
  ),
  (
    'python-development',
    'Python Development',
    'Develop clean Python applications, backend services, data processing utilities, and structured problem-solving projects.',
    'Backend & Automation Engineering',
    ARRAY['Python', 'OOP', 'APIs', 'Data Handling', 'Testing'],
    true
  ),
  (
    'ai-machine-learning',
    'Artificial Intelligence & Machine Learning',
    'Explore practical machine learning pipelines, model evaluation, and AI-powered application workflows through guided project execution.',
    'Applied AI & ML',
    ARRAY['Python', 'Supervised ML', 'Data Preprocessing', 'Model Evaluation', 'AI Integration'],
    true
  ),
  (
    'ui-ux-design',
    'UI/UX Design',
    'Learn user-centered design principles, wireframing, design systems, and responsive interface prototyping for digital products.',
    'Product & Interface Design',
    ARRAY['User Flows', 'Wireframing', 'Design Systems', 'Prototyping', 'Usability'],
    true
  ),
  (
    'data-science',
    'Data Science',
    'Work with real datasets to perform exploratory analysis, statistical reasoning, visualization, and actionable insight reporting.',
    'Analytics & Data Insights',
    ARRAY['Python', 'Data Cleaning', 'Exploratory Analysis', 'Visualization', 'Reporting'],
    true
  )
ON CONFLICT (slug) DO NOTHING;

-- Seed 3 Duration & Fee Options per Program (15 Days - 999, 1 Month - 1500, 2 Months - 2000)
INSERT INTO public.program_durations (program_id, duration_label, fee, sort_order, is_active)
SELECT p.id, d.duration_label, d.fee, d.sort_order, true
FROM public.internship_programs p
CROSS JOIN (
  VALUES
    ('15 Days', 999, 1),
    ('1 Month', 1500, 2),
    ('2 Months', 2000, 3)
) AS d(duration_label, fee, sort_order)
ON CONFLICT (program_id, duration_label) DO NOTHING;

-- Seed 1 initial task record per program (Admin uploads the actual task PDF and sets deadlines)
INSERT INTO public.tasks (program_id, title, description, is_active)
SELECT
  p.id,
  p.title || ' – Practical Internship Project Task',
  'Download the official task brief PDF for ' || p.title || ' once your enrollment is approved, complete all project deliverables, and upload your work for review.',
  true
FROM public.internship_programs p
WHERE NOT EXISTS (
  SELECT 1 FROM public.tasks t WHERE t.program_id = p.id
);

-- Seed editable Website Content sections (no fabricated claims)
INSERT INTO public.website_content (section_key, title, subtitle, body, metadata, is_published)
VALUES
  (
    'projects_showcase',
    'Digital Solutions & Engineering Capabilities',
    'Practical products and technology capabilities delivered under Techlura Technology Services.',
    'Showcase verified client solutions, internal tools, and technical prototypes here. Administrators can publish or update project entries directly from Website Content Management.',
    '{"entries": []}'::jsonb,
    true
  ),
  (
    'events_showcase',
    'Events & Community Engagement',
    'Workshops, hackathons, and student innovation programs led by Techlura.',
    'Verified workshops, college technical events, hackathons, and institutional collaborations added by the Techlura team appear here.',
    '{"entries": []}'::jsonb,
    true
  )
ON CONFLICT (section_key) DO NOTHING;
