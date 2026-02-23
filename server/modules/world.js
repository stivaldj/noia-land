module.exports = (app) => {
  app.get("/world/global", (req, res) => {
    res.json({
      hub: true,
      buildings: ["bar", "guild_hall", "market"]
    });
  });
};
