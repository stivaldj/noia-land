const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { initDB } = require("./db/init");

const app = express();
app.use(cors());
app.use(express.json());

initDB();

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

require("./modules/realtime")(io);
require("./modules/auth")(app);
require("./modules/agents")(app);
require("./modules/contracts")(app);
require("./modules/world")(app);

server.listen(3001, () => {
  console.log("Backend running on 3001");
});
