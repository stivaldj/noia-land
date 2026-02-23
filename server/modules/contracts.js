const Database = require("better-sqlite3");
const db = new Database("server/db/database.sqlite");
const { v4: uuid } = require("uuid");

module.exports = (app) => {
  app.post("/contracts", (req, res) => {
    const id = uuid();
    const { buyer_id, seller_agent_id, price } = req.body;

    db.prepare(`
      INSERT INTO contracts (id, buyer_id, seller_agent_id, price, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, buyer_id, seller_agent_id, price, "DRAFT");

    res.json({ id });
  });

  app.post("/contracts/:id/status", (req, res) => {
    const { status } = req.body;

    db.prepare(`
      UPDATE contracts SET status = ? WHERE id = ?
    `).run(status, req.params.id);

    res.json({ ok: true });
  });
};
