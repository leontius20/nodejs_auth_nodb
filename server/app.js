const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authController = require("./controllers/authController");

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/views/index.html");
});

app.get("/api/items", (req, res) => {
  const total = 10000;
  const offset = parseInt(req.query.offset) || 0;
  const limit = parseInt(req.query.limit) || 100;

  const items = Array.from(
    { length: Math.min(limit, total - offset) },
    (_, i) => ({
      id: offset + i + 1,
      title: `Item #${offset + i + 1}`,
      imageUrl: `https://picsum.photos/seed/${offset + i + 1}/200/160`,
    }),
  );

  res.json({ total, items });
});

app.post("/register", authController.register);
app.post("/login", authController.login);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
