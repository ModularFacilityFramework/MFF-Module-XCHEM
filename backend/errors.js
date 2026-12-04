// A failed request tells the caller what failed, never why: driver and database
// messages can name accounts, hosts and tables. The detail goes to the log.
module.exports = function fail(res, message, err) {
  console.error(`[xchem] ${message}:`, err);
  res.status(500).json({ error: message });
};
