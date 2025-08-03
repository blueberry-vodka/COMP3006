const dayjs = require("dayjs");
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET;

class Util {
  static log() {
    try {
      const val = dayjs().format("YYYY-MM-DD HH:mm:ss:SSS") + "-->";
      console.log(val, ...arguments);
    } catch (ex) {
      console.log("error", ex);
    }
    return true;
  }

  static clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  static generateToken(userInfo) {
    const token = jwt.sign({ userInfo }, JWT_SECRET, { expiresIn: "1d" });
    return token;
  }

  static async checkTokenVerify(token) {
    return new Promise((resolve, reject) => {
      jwt.verify(token, JWT_SECRET, (error, decode) => {
        // console.log("verify token", error, decode);
        if (error) {
          reject(error.message || ex);
        } else {
          resolve(decode.userInfo);
        }
      });
    });
  }

  static async checkUserIsLogin(req, res, next) {
    try {
      if (!req.userInfo) {
        res.status(401).json({ code: 401, message: "User is not login" });
        return;
      }
      next();
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ code: 400, message: ex.message || ex });
    }
  }
  static async checkUserIsAdmin(req, res, next) {
    try {
      if (!req.userInfo) {
        res.status(401).json({ code: 401, message: "User is not login" });
        return;
      }

      if (req.userInfo.role != 1) {
        res.status(403).json({ code: 403, message: "User is not admin" });
        return;
      }

      next();
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ code: 400, message: ex.message || ex });
    }
  }
}

module.exports = Util;
