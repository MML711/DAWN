// Figures per calendar month for the admin dashboard. Months are in UTC,
// oldest first, ending with the current month; a month with nothing in it is
// still listed, with zeros.

const MAX_MONTHS = 24;
const MONTHS_MESSAGE = `months must be a whole number from 1 to ${MAX_MONTHS}.`;

// The ?months= query value, or the default when it's missing. null when it
// isn't a whole number from 1 to MAX_MONTHS.
function monthCount(value, fallback) {
  if (value === undefined) return fallback;
  const count = Number(value);
  return Number.isInteger(count) && count >= 1 && count <= MAX_MONTHS ? count : null;
}

function lastMonths(count) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1));
    return { year: start.getUTCFullYear(), month: start.getUTCMonth() + 1, start };
  });
}

// Groups the documents created in the last `count` months by month.
// sums: the $group accumulators, e.g. { total: { $sum: "$amount" } }.
// addFields: optional fields to compute on each document first.
async function monthly(Model, { count, match = {}, addFields, sums }) {
  const months = lastMonths(count);
  const rows = await Model.aggregate([
    { $match: { ...match, createdAt: { $gte: months[0].start } } },
    ...(addFields ? [{ $addFields: addFields }] : []),
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        ...sums,
      },
    },
  ]);
  const fields = Object.keys(sums);
  return months.map(({ year, month }) => {
    const row = rows.find((r) => r._id.year === year && r._id.month === month);
    return { year, month, ...Object.fromEntries(fields.map((field) => [field, row ? row[field] : 0])) };
  });
}

module.exports = { monthly, monthCount, MONTHS_MESSAGE };
