// Basic User Model
const bcrypt = require("bcrypt");

class User {
  constructor(username, password) {
    this.username = username;
    this.password = password;
  }

  async hashPassword() {
    this.password = await bcrypt.hash(this.password, 10);
  }

  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }
}

module.exports = User;
