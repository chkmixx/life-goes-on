INSERT INTO categories (name) VALUES
('IT'),
('Design'),
('Marketing'),
('Business'),
('Education');

INSERT INTO vacancies
(title, company, country, city, salary, currency, job_type, description, category_id)
VALUES
('Frontend Developer Intern', 'TechNova', 'Kazakhstan', 'Astana', 150000, 'KZT', 'Internship', 'Learn React and JavaScript development.', 1),
('Backend Developer Intern', 'CodeLab', 'Kazakhstan', 'Almaty', 180000, 'KZT', 'Internship', 'Work with Node.js and databases.', 1),
('Junior Python Developer', 'DataWorks', 'Kazakhstan', 'Astana', 250000, 'KZT', 'Full-time', 'Develop Python applications.', 1),
('Java Developer Intern', 'SoftVision', 'Germany', 'Berlin', 1200, 'EUR', 'Internship', 'Assist with Java backend development.', 1),
('QA Tester Intern', 'TestPro', 'Kazakhstan', 'Astana', 120000, 'KZT', 'Internship', 'Test web applications and report bugs.', 1),
('UI Designer', 'CreativeLab', 'Kazakhstan', 'Almaty', 220000, 'KZT', 'Part-time', 'Create user interfaces and prototypes.', 2),
('Graphic Designer Intern', 'Pixel Studio', 'USA', 'New York', 1000, 'USD', 'Internship', 'Create visual content for clients.', 2),
('UX Research Assistant', 'DesignHub', 'UK', 'London', 900, 'GBP', 'Part-time', 'Research user experience.', 2),
('Social Media Manager', 'MediaPro', 'Kazakhstan', 'Astana', 200000, 'KZT', 'Full-time', 'Manage social media accounts.', 3),
('Content Creator Intern', 'DigitalWay', 'Kazakhstan', 'Almaty', 100000, 'KZT', 'Internship', 'Create content for social platforms.', 3),
('SEO Specialist', 'GrowthLab', 'USA', 'Chicago', 2500, 'USD', 'Full-time', 'Improve website search rankings.', 3),
('Marketing Assistant', 'BrandHouse', 'Germany', 'Munich', 1100, 'EUR', 'Part-time', 'Support marketing campaigns.', 3),
('Business Analyst Intern', 'FinTech Group', 'Kazakhstan', 'Astana', 170000, 'KZT', 'Internship', 'Analyze business processes and data.', 4),
('Project Assistant', 'Global Solutions', 'UK', 'Manchester', 1000, 'GBP', 'Part-time', 'Assist project managers.', 4),
('Sales Representative', 'NextMarket', 'Kazakhstan', 'Almaty', 230000, 'KZT', 'Full-time', 'Work with customers and sales.', 4),
('HR Assistant Intern', 'PeopleFirst', 'USA', 'Boston', 1200, 'USD', 'Internship', 'Support recruitment processes.', 4),
('English Tutor', 'EduWorld', 'Kazakhstan', 'Astana', 150000, 'KZT', 'Part-time', 'Teach English to students.', 5),
('Teaching Assistant', 'Smart Academy', 'Kazakhstan', 'Almaty', 130000, 'KZT', 'Part-time', 'Help teachers prepare lessons.', 5),
('Online Course Assistant', 'LearnTech', 'USA', 'Remote', 1500, 'USD', 'Full-time', 'Support online education courses.', 5),
('Math Tutor Intern', 'Future School', 'Germany', 'Berlin', 800, 'EUR', 'Internship', 'Assist with mathematics lessons.', 5);
