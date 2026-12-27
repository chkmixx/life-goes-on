DROP TABLE IF EXISTS vacancies CASCADE;
DROP TABLE IF EXISTS categories CASCADE;

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE vacancies (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    company VARCHAR(150) NOT NULL,
    country VARCHAR(100) NOT NULL,
    city VARCHAR(100),
    salary INTEGER CHECK (salary >= 0),
    currency VARCHAR(10) DEFAULT 'USD',
    job_type VARCHAR(50) NOT NULL
        CHECK (job_type IN ('Internship', 'Part-time', 'Full-time')),
    description TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
