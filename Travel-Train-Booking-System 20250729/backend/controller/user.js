const express = require("express");
const Db = require("../db");
const Util = require("../util");

const checkEmailVerify = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const router = express.Router();
router
  .get("/", async (req, res) => {
    try {
      res.json({ message: "Hello from user", ts: new Date().toLocaleString() });
    } catch (ex) {
      console.log("error", ex);
    }
  })
  .get("/info", async (req, res) => {
    try {
      if (!req.userInfo) {
        throw new Error({ status: 401, message: "please login first" });
      }
      const { username, email, phone, desc, address } = req.userInfo || {};
      res.json({ username, email, phone, desc, address });
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ message: ex.message });
    }
  })
  .post("/register", async (req, res) => {
    try {
      //
      const { username, password, email, desc, phone, address } = req.body || {};
      if (!username || !password) {
        throw new Error("username and password are required");
      }
      
      if (!checkEmailVerify(email)) {
        throw new Error("email is invalid");
      }
      const userInfo = await Db.UserModel.findOne({ username: username });
      if (userInfo) {
        throw new Error("username is already exist");
      }
      const emailInfo = await Db.UserModel.findOne({ email: email });
      if (emailInfo) {
        throw new Error("email is already exist");
      }

      const data = { username, password, email, phone, desc, address };
      await Db.UserModel.create(data);
      res.json({ message: "success" });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .put("/", async (req, res) => {
    try {
      if (!req.userInfo) {
        throw new Error({ status: 401, message: "please login first" });
      }
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ message: ex.message });
    }
  })
  .post("/login", async (req, res) => {
    try {
      //
      const { username, password } = req.body || {};
      if (!username) {
        throw new Error("username is required");
      }
      if (!password) {
        throw new Error("password is required");
      }
      const userInfo = await Db.UserModel.findOne({ username: username });
      if (!userInfo) {
        throw new Error("username or password is wrong");
      }
      if (password != userInfo.password) {
        throw new Error("username or password is wrong");
      }
      const ui = JSON.parse(JSON.stringify(userInfo));
      delete ui.password;
      const token = Util.generateToken(ui);
      const tmp = await Util.checkTokenVerify(token);

      res.json({ token: token, ...tmp });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  });

module.exports = router;
