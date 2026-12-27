import { categoryRepository } from "../repositories/categoryRepository.js";

export const categoryService = {
    async getAll() {
        return categoryRepository.getAll();
    },

    async getById(id) {
        if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
            const error = new Error("Invalid category ID");
            error.statusCode = 400;
            throw error;
        }

        const category = await categoryRepository.getById(Number(id));

        if (!category) {
            const error = new Error("Category not found");
            error.statusCode = 404;
            throw error;
        }

        return category;
    }
};
