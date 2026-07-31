const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io = null;

function userRoom(userId) {
  return `user:${userId}`;
}

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || '*',
      methods: ['GET', 'POST'],
    },
  });

  // Every socket must present a valid JWT (same token used for the REST API)
  // as `auth: { token }` on connection. This is what guarantees notifications
  // only ever reach the room of the user they belong to - never a broadcast.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = payload;
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const room = userRoom(socket.user.id);
    socket.join(room);
    console.log(`[socket] user ${socket.user.id} connected -> joined ${room}`);

    socket.on('disconnect', () => {
      console.log(`[socket] user ${socket.user.id} disconnected`);
    });
  });

  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized yet - call initSocket first');
  return io;
}

// Emits a notification event only to the room of the target user.
function emitToUser(userId, event, payload) {
  if (!io) return; // socket layer may be down; DB write already happened, so nothing is lost
  io.to(userRoom(userId)).emit(event, payload);
}

module.exports = { initSocket, getIO, emitToUser };
