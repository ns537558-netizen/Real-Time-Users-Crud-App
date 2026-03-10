const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

/* ===== In-Memory Database ===== */
let users = [];
let idCounter = 1;

/* ===== CRUD APIs ===== */

// GET all users
app.get("/api/users", (req, res) => {
    res.json(users);
});

// CREATE user
app.post("/api/users", (req, res) => {
    const newUser = {
        id: idCounter++,
        name: req.body.name,
        email: req.body.email
    };
    users.push(newUser);

    io.emit("usersUpdated", users); // Real-time sync
    res.json(newUser);
});

// UPDATE user
app.put("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find(u => u.id === id);

    if (!user) return res.status(404).json({ message: "User not found" });

    user.name = req.body.name;
    user.email = req.body.email;

    io.emit("usersUpdated", users);
    res.json(user);
});

// DELETE user
app.delete("/api/users/:id", (req, res) => {
    const id = parseInt(req.params.id);
    users = users.filter(u => u.id !== id);

    io.emit("usersUpdated", users);
    res.json({ message: "User deleted" });
});

/* ===== Socket.IO ===== */

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Send current users list
    socket.emit("usersUpdated", users);
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});