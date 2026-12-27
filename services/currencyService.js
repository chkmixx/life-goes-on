const API_URL = "https://api.frankfurter.dev/v2";

function createError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

export async function convertCurrency(amount, from, to) {
    const value = Number(amount);

    if (!Number.isFinite(value) || value < 0) {
        throw createError("Amount must be a non-negative number", 400);
    }

    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
        throw createError("Invalid currency code", 400);
    }

    if (from === to) {
        return {
            amount: value,
            from,
            to,
            rate: 1,
            convertedAmount: value,
            date: null
        };
    }

    let response;

    try {
        response = await fetch(`${API_URL}/rate/${from}/${to}`);
    } catch {
        throw createError("Currency service is unavailable", 502);
    }

    if (!response.ok) {
        throw createError("Exchange rate is unavailable for these currencies", 400);
    }

    const data = await response.json();
    const convertedAmount = value * data.rate;

    return {
        amount: value,
        from,
        to,
        rate: data.rate,
        convertedAmount: Number(convertedAmount.toFixed(2)),
        date: data.date
    };
}
