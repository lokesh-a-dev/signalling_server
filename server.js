const WebSocket = require("ws");

const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

const rooms = {}; // { roomId: [ws1, ws2] }

wss.on("connection", (ws) => {

  ws.on("message", (message) => {
    const data = JSON.parse(message);

    // Join room
    if (data.type === "join") {
      ws.roomId = data.room;

      if (!rooms[data.room]) {
        rooms[data.room] = [];
      }

      rooms[data.room].push(ws);

      console.log("User joined room:", data.room);
      return;
    }

    // Forward signaling only inside room
    if (ws.roomId && rooms[ws.roomId]) {
      rooms[ws.roomId].forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    }
  });

  ws.on("close", () => {
    if (ws.roomId && rooms[ws.roomId]) {
      rooms[ws.roomId] = rooms[ws.roomId].filter(c => c !== ws);
    }
  });
});

console.log("Signaling server running on port:", PORT);