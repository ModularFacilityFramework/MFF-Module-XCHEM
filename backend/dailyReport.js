// XCHEM's part of core's daily report (core >= 0.1.379,
// docs/MFF-Core_module-core-api.md, "A module's part of the daily report"): how
// many campaigns were started that day, or null, which core lists under
// "Nothing to report". A count only, never project or campaign names. A failed
// query throws: core then shows that XCHEM did not answer, rather than that
// nothing happened.
module.exports = function dailyReport(pool) {
  return async ({ from, to }) => {
    let conn;
    try {
      conn = await pool.getConnection();
      const [row] = await conn.query(
        'SELECT COUNT(*) AS n FROM xchem_campaigns WHERE created_at >= ? AND created_at < ?',
        [from, to]
      );
      const n = Number(row.n);
      if (!n) return null;
      const sentence = n === 1
        ? '1 fragment-screening campaign was started.'
        : `${n} fragment-screening campaigns were started.`;
      return { light: 'ok', sentence, needs: [] };
    } finally {
      if (conn) conn.release();
    }
  };
};
