const Database = require("better-sqlite3");
const db = new Database("server/db/database.sqlite");
const { v4: uuid } = require("uuid");

module.exports = (app) => {
  app.post("/agents", (req, res) => {
    const id = uuid();
    const { owner_id, name, skill, public } = req.body;

    db.prepare(`
      INSERT INTO agents (id, owner_id, name, skill, public)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, owner_id, name, skill, public ? 1 : 0);

    res.json({ id });
  });

  app.get("/agents/public", (req, res) => {
    const agents = db.prepare(`
      SELECT * FROM agents WHERE public = 1
    `).all();

    res.json(agents);
  });
};
