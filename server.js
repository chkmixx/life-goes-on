import express from "express";
import "dotenv/config";
import { pool } from "./config/db.js";

import vacancyRoutes from "./routes/vacancyRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import currencyRoutes from "./routes/currencyRoutes.js";

import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", async (req, res, next) => {
  try {
    await pool.query("SELECT 1");

    res.status(200).json({
      success: true,
      message: "Server and database are working"
    });
  } catch (error) {
    next(error);
  }
});

app.use("/api/vacancies", vacancyRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/currency", currencyRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`LIFE GOES ON server running on port ${PORT}`);
});
