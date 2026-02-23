module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("Client connected");

    socket.on("agent_status_update", (data) => {
      io.emit("agent_status_update", data);
    });
  });
};
