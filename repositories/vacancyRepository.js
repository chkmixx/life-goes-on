import { pool } from "../config/db.js";

export const vacancyRepository = {
    async getAll(filters = {}) {
        let query = `
            SELECT v.*, c.name AS category
            FROM vacancies v
            JOIN categories c ON v.category_id = c.id
            WHERE 1 = 1
        `;

        const values = [];

        if (filters.search) {
            values.push(`%${filters.search}%`);
            query += ` AND (
                v.title ILIKE $${values.length}
                OR v.company ILIKE $${values.length}
            )`;
        }

        if (filters.country) {
            values.push(filters.country);
            query += ` AND v.country = $${values.length}`;
        }

        if (filters.category) {
            values.push(filters.category);
            query += ` AND c.name = $${values.length}`;
        }

        if (filters.job_type) {
            values.push(filters.job_type);
            query += ` AND v.job_type = $${values.length}`;
        }

        query += " ORDER BY v.id";

        const result = await pool.query(query, values);
        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            `SELECT v.*, c.name AS category
             FROM vacancies v
             JOIN categories c ON v.category_id = c.id
             WHERE v.id = $1`,
            [id]
        );

        return result.rows[0];
    },

    async create(data) {
        const result = await pool.query(
            `INSERT INTO vacancies
            (title, company, country, city, salary,
             currency, job_type, description, category_id)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             RETURNING *`,
            [
                data.title,
                data.company,
                data.country,
                data.city ?? null,
                data.salary ?? null,
                data.currency ?? "USD",
                data.job_type,
                data.description,
                data.category_id
            ]
        );

        return result.rows[0];
    },

    async update(id, data) {
        const fields = [
            "title", "company", "country", "city",
            "salary", "currency", "job_type",
            "description", "category_id"
        ];

        const values = [];
        const updates = [];

        for (const field of fields) {
            if (data[field] !== undefined) {
                values.push(data[field]);
                updates.push(`${field} = $${values.length}`);
            }
        }

        if (updates.length === 0) {
            return this.getById(id);
        }

        values.push(id);

        const result = await pool.query(
            `UPDATE vacancies
             SET ${updates.join(", ")}
             WHERE id = $${values.length}
             RETURNING *`,
            values
        );

        return result.rows[0];
    },

    async delete(id) {
        const result = await pool.query(
            `DELETE FROM vacancies
             WHERE id = $1
             RETURNING *`,
            [id]
        );

        return result.rows[0];
    }
};
