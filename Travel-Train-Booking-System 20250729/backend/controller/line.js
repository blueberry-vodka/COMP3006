const express = require("express");
const Db = require("../db");
const Util = require("../util");

const router = express.Router();
router
  .get("/", async (req, res) => {
    try {
      console.log("enter get line");
      const list = await Db.LineModel.find({}, {}, { orderBy: {} }).sort({ time: 1 });
      res.json({ message: "success", data: list });
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ message: ex.message });
    }
  })
  .get("/:id", async (req, res) => {
    try {
      if (!Db.isValidMongoId(req.params.id)) {
        throw new Error("id is invalid");
      }
      const info = await Db.LineModel.findById(req.params.id);
      res.json({ message: "success", data: info });
    } catch (ex) {
      // console.log("error", ex.message || ex);
      res.status(400).json({ message: ex.message });
    }
  })
  .delete("/:id", Util.checkUserIsAdmin, async (req, res) => {
    try {
      if (!Db.isValidMongoId(req.params.id)) {
        throw new Error("id is invalid");
      }
      const info = await Db.LineModel.findByIdAndDelete(req.params.id);
      res.json({ message: "success", data: info });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .put("/:id", Util.checkUserIsAdmin, async (req, res) => {
    try {
      if (!Db.isValidMongoId(req.params.id)) {
        throw new Error("id is invalid");
      }
      const id = req.params.id;
      const { name, price, from, to, time, limit } = req.body || {};
      if (!name) {
        throw new Error("name is required");
      }

      if (!price) {
        throw new Error("price is required");
      }
      if (!to) {
        throw new Error("to is required");
      }
      if (!from) {
        throw new Error("from is required");
      }
      if (!time) {
        throw new Error("time is required");
      }
      if (!limit) {
        throw new Error("limit is required");
      }

      const data = { name, price, from, to, time, limit };

      const exists = await Db.LineModel.findOne({ name, _id: { $ne: id } });
      if (exists) {
        throw new Error("line name is exist");
      }
      data.update_at = Date.now();

      const info = await Db.LineModel.findByIdAndUpdate(req.params.id, data);
      res.json({ message: "success", data: info });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .post("/", Util.checkUserIsAdmin, async (req, res) => {
    try {
      const { name, price, from, to, time, limit } = req.body || {};
      if (!name) {
        throw new Error("name is required");
      }
      if (!price) {
        throw new Error("price is required");
      }
      if (!to) {
        throw new Error("to is required");
      }
      if (!from) {
        throw new Error("from is required");
      }
      if (!time) {
        throw new Error("time is required");
      }
      if (!limit) {
        throw new Error("limit is required");
      }
      const info = await Db.LineModel.findOne({ name });
      if (info) {
        throw new Error("line name is exist");
      }

      const data = { name, price, from, to, time, limit };
      const tmp = await Db.LineModel.create(data);

      res.json({ msg: "success", data: tmp });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  });

module.exports = router;
