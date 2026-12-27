import { vacancyRepository } from "../repositories/vacancyRepository.js";
import { categoryRepository } from "../repositories/categoryRepository.js";

const allowedJobTypes = [
    "Internship",
    "Part-time",
    "Full-time"
];

const allowedCurrencies = [
    "KZT", "USD", "GBP", "EUR", "PLN", "CZK",
    "CHF", "NOK", "SEK", "DKK", "TRY", "RUB",
    "UAH", "KRW", "JPY", "CNY", "INR", "SGD",
    "AUD", "CAD", "NZD", "AED", "SAR", "BRL",
    "MXN", "ZAR", "THB", "MYR", "IDR", "VND",
    "GEL", "UZS", "KGS", "AZN", "AMD"
];

const requiredFields = [
    "title",
    "company",
    "country",
    "job_type",
    "description",
    "category_id"
];

function validateVacancy(data, partial = false) {
    for (const field of requiredFields) {
        if (!partial && (
            data[field] === undefined ||
            data[field] === null ||
            data[field] === ""
        )) {
            const error = new Error(`${field} is required`);
            error.statusCode = 400;
            throw error;
        }
    }

    if (partial && Object.keys(data).length === 0) {
        const error = new Error("At least one field is required");
        error.statusCode = 400;
        throw error;
    }

    if (data.country !== undefined &&
        (typeof data.country !== "string" || !data.country.trim())) {
        const error = new Error("Country must be a non-empty string");
        error.statusCode = 400;
        throw error;
    }

    if (data.currency !== undefined &&
        !allowedCurrencies.includes(String(data.currency).toUpperCase())) {
        const error = new Error("Invalid currency code");
        error.statusCode = 400;
        throw error;
    }

    if (data.salary !== undefined && data.salary !== null) {
        if (!Number.isFinite(Number(data.salary)) || Number(data.salary) < 0) {
            const error = new Error("Salary must be a non-negative number");
            error.statusCode = 400;
            throw error;
        }
    }

    if (data.category_id !== undefined) {
        if (!Number.isInteger(Number(data.category_id))) {
            const error = new Error("Invalid category ID");
            error.statusCode = 400;
            throw error;
        }
    }

    if (data.job_type !== undefined &&
        !allowedJobTypes.includes(data.job_type)) {
        const error = new Error("Invalid job type");
        error.statusCode = 400;
        throw error;
    }
}

function validateId(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        const error = new Error("Invalid vacancy ID");
        error.statusCode = 400;
        throw error;
    }

    return Number(id);
}

export const vacancyService = {
    async getAll(filters) {
        return vacancyRepository.getAll(filters);
    },

    async getById(id) {
        const vacancyId = validateId(id);
        const vacancy = await vacancyRepository.getById(vacancyId);

        if (!vacancy) {
            const error = new Error("Vacancy not found");
            error.statusCode = 404;
            throw error;
        }

        return vacancy;
    },

    async create(data) {
        validateVacancy(data);

        const category = await categoryRepository.getById(data.category_id);

        if (!category) {
            const error = new Error("Category not found");
            error.statusCode = 404;
            throw error;
        }

        return vacancyRepository.create(data);
    },

    async update(id, data) {
        const vacancyId = validateId(id);

        const existing = await vacancyRepository.getById(vacancyId);

        if (!existing) {
            const error = new Error("Vacancy not found");
            error.statusCode = 404;
            throw error;
        }

        validateVacancy(data, true);

        if (data.category_id !== undefined) {
            const category = await categoryRepository.getById(data.category_id);

            if (!category) {
                const error = new Error("Category not found");
                error.statusCode = 404;
                throw error;
            }
        }

        return vacancyRepository.update(vacancyId, data);
    },

    async delete(id) {
        const vacancyId = validateId(id);
        const deleted = await vacancyRepository.delete(vacancyId);

        if (!deleted) {
            const error = new Error("Vacancy not found");
            error.statusCode = 404;
            throw error;
        }

        return deleted;
    }
};
