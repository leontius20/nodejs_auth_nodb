const User = require("../models/User");
const fs = require("fs/promises");
const path = require("path");

const USERS_FILE = path.join(__dirname, "../users.json");

async function loadUsers() {
  try {
    const data = await fs.readFile(USERS_FILE, "utf8");
    const userData = JSON.parse(data);
    return userData.map((u) => new User(u.username, u.password));
  } catch (err) {
    return [];
  }
}

async function saveUsers(users) {
  const userData = users.map((u) => ({
    username: u.username,
    password: u.password,
  }));
  await fs.writeFile(USERS_FILE, JSON.stringify(userData, null, 2));
}

const register = async (req, res) => {
  const { username, password } = req.body;
  const users = await loadUsers();
  const user = new User(username, password);
  await user.hashPassword();
  users.push(user);
  await saveUsers(users);
  res.status(201).send("User registered");
};

const login = async (req, res) => {
  const { username, password } = req.body;
  const users = await loadUsers();
  const user = users.find((u) => u.username === username);
  if (user && (await user.comparePassword(password))) {
    res.send("Login successful");
  } else {
    res.status(401).send("Invalid credentials");
  }
};

module.exports = { register, login };
