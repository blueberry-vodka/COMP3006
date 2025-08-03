require("dotenv").config();

const http = require("http");
const express = require("express");
const app = express();
const user = require("./controller/user.js");
const line = require("./controller/line.js");
const station = require("./controller/station.js");
const booking = require("./controller/booking.js");
const dayjs = require("dayjs");
const util = require("./util.js");
const Db = require("./db.js");
const Util = require("./util.js");

const WebSocket = require("ws");

const port = process.env.PORT || 3410;

app
  .use(express.static("public"))
  .use(express.json())
  .use(async (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Content-Type, Content-Length, Authorization, Accept, X-Requested-With,Token");
    res.header("Access-Control-Allow-Methods", "PUT, POST, GET, DELETE, OPTIONS");

    const { method, url, headers } = req;
    util.log(method, url);

    if (req.method == "OPTIONS") {
      res.status(204).json({});
      return;
    }

    const { token } = headers;
    if (token) {
      try {
        req.userInfo = await util.checkTokenVerify(token);
        req.userInfo.user_id = req.userInfo.id;
      } catch (ex) {
        util.log("error", ex);
        res.status(401).json({ code: 401, message: ex.message || ex });
        return;
      }
    }
    next();
  })
  .get("/api", (req, res, next) => {
    res.json({ msg: "ok", ts: dayjs().format("YYYY-MM-DD HH:mm:ss:SSS") });
  })
  .use("/api/user", user)
  .use("/api/line", line)
  .use("/api/station", station)
  .use("/api/booking", Util.checkUserIsLogin, booking);

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

server.listen(port, async () => {
  Util.log(`server is running on http://localhost:${port}/api`);
  if (process.env.DBConnect) {
    await Db.connect(process.env.DBConnect);
  }
});

const client_map = new Map();
const line_client_map = new Map();

wss.on("connection", async function (ws, req) {
  const token = req.url.split("?")[1].split("=")[1];
  // const socketId = req.headers["sec-websocket-key"];
  // Util.log("websocket client connected", socketId, token);
  try {
    const ui = await Util.checkTokenVerify(token);
    // Util.log("user info", ui);

    ws.userInfo = ui;
    client_map.set(ui.id, ws);

    sendMsg = (client, cmd, data) => {
      client.send(JSON.stringify({ cmd, data }));
    };

    sendMsg(ws, "connect", { message: "client connection success" });

    ws.on("message", (args) => {
      const data = JSON.parse(args);

      receivedData(data);
    });

    const receivedData = (body) => {
      const { cmd, data } = body;
      Util.log("received: " + cmd, data);
      switch (cmd) {
        case "getLineInfo":
          handleCmd_getLineInfo(data);
        case "reply":
          // console.log("reply", data);
          handleCmd_reply(data);
          break;
        case "getUserList":
          handleCmd_getUserList(data);
          break;
        case "getLineList":
          handleCmd_getLineList(data);
          break;
        case "getLineMessage":
          handleCmd_getLineMessage(data);
          break;
        case "getReplyMessage":
          handleCmd_getReplyMessage(data);
          break;
      }
    };

    const handleCmd_getReplyMessage = async (data) => {
      try {
        const { user_id, line_id } = data;
        const list = await Db.MessageModel.find({ line_id, $or: [{ user_id }, { reply_user_id: user_id }] });
        // console.log("getLineMessage", list);

        const tmp_list = Util.clone(list);

        const user_ids = [...new Set(list.map((p) => p.user_id)), ...new Set(list.map((p) => p.reply_user_id))];
        const user_list = await Db.UserModel.find({ _id: { $in: user_ids } });

        tmp_list.forEach((p) => {
          p.user_info = user_list.find((a) => a.id == p.user_id);
          if (p.reply_user_id) {
            p.reply_user_info = user_list.find((a) => a.id == p.reply_user_id);
          }
        });

        sendMsg(ws, "getReplyMessage", tmp_list);
      } catch (ex) {
        console.log("error", ex);
      }
    };

    const handleCmd_getLineMessage = async (data) => {
      try {
        const list = await Db.MessageModel.find({ line_id: data.line_id, $or: [{ user_id: ui.id }, { reply_user_id: ui.id }] });
        // console.log("getLineMessage", list);
        const tmp_list = Util.clone(list);

        const user_ids = [...new Set(list.map((p) => p.user_id)), ...new Set(list.map((p) => p.reply_user_id))];
        const user_list = await Db.UserModel.find({ _id: { $in: user_ids } });

        tmp_list.forEach((p) => {
          p.user_info = user_list.find((a) => a.id == p.user_id);
          if (p.reply_user_id) {
            p.reply_user_info = user_list.find((a) => a.id == p.reply_user_id);
          }
        });

        sendMsg(ws, "getLineMessage", tmp_list);
      } catch (ex) {
        console.log("error", ex);
      }
    };

    const handleCmd_getLineList = async () => {
      try {
        const userLine = await Db.BookingModel.find({ user_id: ui.id });
        const line_ids = [...new Set(userLine.map((p) => p.line_id))];
        const lines = await Db.LineModel.find({ _id: { $in: line_ids } });

        sendMsg(ws, "getLineList", lines);
      } catch (ex) {
        console.log("error", ex);
      }
    };

    const handleCmd_getUserList = async (data) => {
      try {
        const list = await Db.MessageModel.find({ line_id: data.line_id, user_id: { $ne: ui.id } });
        const user_ids = [...new Set(list.map((p) => p.user_id))];
        const users = await Db.UserModel.find({ _id: { $in: user_ids } });
        const tmp_users = Util.clone(users);
        tmp_users.forEach((u) => {
          delete u.password;
        });
        sendMsg(ws, "getUserList", tmp_users);
      } catch (ex) {
        console.log("error", ex);
      }
    };

    const handleCmd_getLineInfo = async (data) => {
      try {
        const line = await Db.LineModel.findById(data.line_id);
        sendMsg(ws, "getLineInfo", line);
        ws.line = line;
        line_client_map.set(data.line_id, ws);
       
      } catch (ex) {
        console.log("error", ex);
      }
    };

    const handleCmd_reply = async (data) => {
      // save msg to db
      if (!!data.message) {
        const row = { ...data, user_id: ui.id };

        await Db.MessageModel.create(row);
        Util.log("--------->", ui.role);
        const reply_data = { id: Date.now(), user_id: ui.id, user_info: ui, line_id: data.line_id, message: data.message };

        // reply msg
        if (ui.role == 2) {
          // find line client
          const client = line_client_map.get(data.line_id);

          if (client) {
            sendMsg(client, "reply", reply_data);
          }
        } else {
          // find reply_user_id client
          const client = client_map.get(data.reply_user_id);

          if (client) {
            sendMsg(client, "reply", reply_data);
          }
        }
        // send self
        sendMsg(ws, "reply", reply_data);
      }
    };
  } catch (ex) {
    Util.log(ex);
    ws.close();
    
  }
});

module.exports = app;
