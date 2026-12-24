export const balance = (entries) => entries.reduce((sum, e) => sum + e.amount, 0);
