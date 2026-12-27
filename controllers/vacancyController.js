import { vacancyService } from "../services/vacancyService.js";

export const vacancyController = {
    async getAll(req, res, next) {
        try {
            const vacancies = await vacancyService.getAll(req.query);

            res.status(200).json({
                success: true,
                count: vacancies.length,
                data: vacancies
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const vacancy = await vacancyService.getById(req.params.id);

            res.status(200).json({
                success: true,
                data: vacancy
            });
        } catch (error) {
            next(error);
        }
    },

    async create(req, res, next) {
        try {
            const vacancy = await vacancyService.create(req.body);

            res.status(201).json({
                success: true,
                message: "Vacancy created successfully",
                data: vacancy
            });
        } catch (error) {
            next(error);
        }
    },

    async update(req, res, next) {
        try {
            const vacancy = await vacancyService.update(
                req.params.id,
                req.body
            );

            res.status(200).json({
                success: true,
                message: "Vacancy updated successfully",
                data: vacancy
            });
        } catch (error) {
            next(error);
        }
    },

    async delete(req, res, next) {
        try {
            const vacancy = await vacancyService.delete(req.params.id);

            res.status(200).json({
                success: true,
                message: "Vacancy deleted successfully",
                data: vacancy
            });
        } catch (error) {
            next(error);
        }
    }
};
