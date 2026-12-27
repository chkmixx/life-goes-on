import { categoryService } from "../services/categoryService.js";

export const categoryController = {
    async getAll(req, res, next) {
        try {
            const categories = await categoryService.getAll();

            res.status(200).json({
                success: true,
                count: categories.length,
                data: categories
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const category = await categoryService.getById(req.params.id);

            res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            next(error);
        }
    }
};
