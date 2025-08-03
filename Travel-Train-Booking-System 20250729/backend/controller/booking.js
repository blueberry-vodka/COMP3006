const express = require("express");
const Db = require("../db");
const Util = require("../util");

const checkEmailVerify = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const line_info = async (line_id) => {
  const line = await Db.LineModel.findById(line_id);
  if (!line) {
    throw new Error("invalid line id");
  }
  return line;
};

const router = express.Router();
router
  .get("/line", async (req, res) => {
    try {
      const booking_list = await Db.BookingModel.find({ user_id: req.userInfo.user_id }).sort({ create_at: -1 });
      const clone_booking_list = JSON.parse(JSON.stringify(booking_list));

      const station_ids = [].concat(
        booking_list.map((item) => item.from),
        booking_list.map((item) => item.to)
      );
      const line_ids = booking_list.map((p) => p.line_id);

      const line_list = await Db.LineModel.find({ _id: { $in: line_ids } });
      const stations_list = await Db.StationModel.find({ _id: { $in: station_ids } });
      const clone_stations = JSON.parse(JSON.stringify(stations_list));
      clone_booking_list.forEach((item) => {
        const from_station = clone_stations.find((station) => station.id == item.from);
        const to_station = clone_stations.find((station) => station.id == item.to);
        item.from_id = item.from;
        item.to_id = item.to;
        item.line = line_list.find((line) => line.id == item.line_id);

        item.from = from_station;
        item.to = to_station;
      });

      res.json({ message: "success", data: clone_booking_list });
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ message: ex.message });
    }
  })
  .post("/line/:line_id/station", async (req, res) => {
    try {
      //
      const { user_id } = req.userInfo;

      const { line_id } = req.params;
      const { from, to } = req.body || {};
      await line_info(line_id);

      if (!from) {
        throw new Error("from station is required");
      }
      if (!to) {
        throw new Error("to station is required");
      }

      if (!Db.isValidMongoId(from)) {
        throw new Error("invalid from station id");
      }

      if (!Db.isValidMongoId(to)) {
        throw new Error("invalid to station id");
      }

      const exists = await Db.BookingModel.findOne({ user_id, line_id, from, to });

      if (exists) {
        throw new Error("booking is exist");
      }

      const data = { user_id, line_id, from, to };
      const tmp = await Db.BookingModel.create(data);
      console.log("tmp", tmp);
      res.json({ message: "success" });
    } catch (ex) {
      res.status(400).json({ message: ex.message });
    }
  })
  .delete("/:id", async (req, res) => {
    try {
      const { user_id } = req.userInfo;
      console.log("----->", { user_id: user_id, _id: req.params.id });
      await Db.BookingModel.deleteOne({ user_id: user_id, _id: req.params.id });
      res.json({ message: "success" });
    } catch (ex) {
      console.log("error", ex);
      res.status(400).json({ message: ex.message });
    }
  })


module.exports = router;
