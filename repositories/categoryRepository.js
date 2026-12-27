import { pool } from "../config/db.js";

export const categoryRepository = {
    async getAll() {
        const result = await pool.query(
            "SELECT * FROM categories ORDER BY id"
        );

        return result.rows;
    },

    async getById(id) {
        const result = await pool.query(
            "SELECT * FROM categories WHERE id = $1",
            [id]
        );

        return result.rows[0];
    }
};
