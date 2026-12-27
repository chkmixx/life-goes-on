import "dotenv/config";
import { pool } from "./config/db.js";

try {
    const counts = await pool.query(`
        SELECT
            (SELECT COUNT(*) FROM vacancies) AS vacancies,
            (SELECT COUNT(*) FROM categories) AS categories
    `);

    const columns = await pool.query(`
        SELECT table_name, column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name IN ('categories', 'vacancies')
        ORDER BY table_name, ordinal_position
    `);

    const constraints = await pool.query(`
    SELECT
        tc.table_name,
        tc.constraint_name,
        tc.constraint_type,
        kcu.column_name,
        ccu.table_name AS referenced_table,
        ccu.column_name AS referenced_column
    FROM information_schema.table_constraints tc
    LEFT JOIN information_schema.key_column_usage kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
    LEFT JOIN information_schema.constraint_column_usage ccu
        ON tc.constraint_name = ccu.constraint_name
        AND tc.table_schema = ccu.table_schema
    WHERE tc.table_schema = 'public'
      AND tc.table_name IN ('categories', 'vacancies')
      AND tc.constraint_type IN (
          'PRIMARY KEY',
          'FOREIGN KEY',
          'UNIQUE'
      )
    ORDER BY tc.table_name, tc.constraint_type;
`);

    console.log("\nDATABASE CONNECTED!");
    console.log("\nRECORD COUNTS:");
    console.table(counts.rows);

    console.log("\nTABLE COLUMNS:");
    console.table(columns.rows);

    console.log("\nDATABASE CONSTRAINTS:");
    console.table(constraints.rows);

} catch (error) {
    console.error("DATABASE ERROR:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
