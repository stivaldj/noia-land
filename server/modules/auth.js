const { v4: uuid } = require("uuid");

module.exports = (app) => {
  app.post("/register", (req, res) => {
    const id = uuid();
    res.json({ id });
  });
};
