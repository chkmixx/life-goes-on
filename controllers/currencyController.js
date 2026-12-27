import { convertCurrency } from "../services/currencyService.js";

export async function convert(req, res, next) {
  try {
    const { amount, from, to } = req.query;

    if (amount === undefined || !from || !to) {
      return res.status(400).json({
        success: false,
        message: "amount, from and to are required"
      });
    }

    const result = await convertCurrency(amount, from.toUpperCase(), to.toUpperCase());

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}
