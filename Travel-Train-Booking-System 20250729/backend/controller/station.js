const express = require("express");
const Db = require("../db");
const Util = require("../util");

const line_info = async (line_id) => {
  const line = await Db.LineModel.findById(line_id);
  if (!line) {
    throw new Error("invalid line id");
  }
  return line;
};
const router = express.Router();
router
  .get("/:line_id", async (req, res) => {
    try {
      const { line_id } = req.params;
      if (!Db.isValidMongoId(line_id)) {
        throw new Error("invalid line id");
      }
      await line_info(line_id);
      const list = await Db.StationModel.find({ line_id }, {}, {}).sort({ time: 1 });
      res.json({ message: "success", data: list });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .get("/:line_id/:station_id", async (req, res) => {
    try {
      const { line_id, station_id } = req.params;
      if (!Db.isValidMongoId(line_id)) {
        throw new Error("invalid line id");
      }
      if (!Db.isValidMongoId(station_id)) {
        throw new Error("invalid station id");
      }
      await line_info(line_id);
      const info = await Db.StationModel.findOne({ line_id, _id: station_id });
      res.json({ message: "success", data: info });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .post("/:line_id", Util.checkUserIsAdmin, async (req, res) => {
    try {
      //
      const { line_id } = req.params;
      if (!Db.isValidMongoId(line_id)) {
        throw new Error("invalid line id");
      }
      await line_info(line_id);

      const { name, desc, time } = req.body || {};
      if (!name) {
        throw new Error("station name is required");
      }
      if (!time) {
        throw new Error("time name is required");
      }

      const exists = await Db.StationModel.findOne({ line_id, name });
      if (exists) {
        throw new Error("station name is exist");
      }

      const data = { line_id, name, desc, time };
      const info = await Db.StationModel.create(data);
      res.json({ message: "success", data: info });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .delete("/:line_id/:station_id", Util.checkUserIsAdmin, async (req, res) => {
    try {
      const { line_id, station_id } = req.params;
      if (!Db.isValidMongoId(line_id)) {
        throw new Error("invalid line id");
      }
      if (!Db.isValidMongoId(station_id)) {
        throw new Error("invalid station id");
      }
      await line_info(line_id);
      await Db.StationModel.deleteOne({ line_id, _id: station_id });
      res.json({ message: "success" });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .put("/:line_id/:station_id", Util.checkUserIsAdmin, async (req, res) => {
    try {
      const { line_id, station_id } = req.params;
      if (!Db.isValidMongoId(line_id)) {
        throw new Error("invalid line id");
      }
      if (!Db.isValidMongoId(station_id)) {
        throw new Error("invalid station id");
      }
      await line_info(line_id);
      const { name, desc, time } = req.body || {};
      if (!name) {
        throw new Error("station name is required");
      }
      if (!time) {
        throw new Error("time name is required");
      }

      const exists = await Db.StationModel.findOne({ line_id, name, _id: { $ne: station_id } });
      if (exists) {
        throw new Error("station name is exist");
      }
      const data = { name, desc, time };
      const info = await Db.StationModel.findByIdAndUpdate(station_id, data);

      if (!info) {
        throw new Error("station not found");
      }
      res.json({ message: "success" });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  });

module.exports = router;
