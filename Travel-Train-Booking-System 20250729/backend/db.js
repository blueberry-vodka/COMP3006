const mongoose = require("mongoose");
const Util = require("./util");
const { Schema } = mongoose;
mongoose.Promise = global.Promise;

class Db {
  static async connect(url) {
    return new Promise((resolve, reject) => {
      mongoose.connect(url, {});
      mongoose.connection
        .on("error", (err) => reject(err))
        .on("close", () => console.log("close connection..."))
        .once("open", () => {
          // Util.log("connection db success...");
          console.log("connection db success...")
          resolve(mongoose.connections[0]);
        });
    });
  }

  static isValidMongoId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  static UserModel = mongoose.model(
    "user",
    new Schema(
      {
        username: String,
        email: String,
        password: String,
        phone: String,
        role: { type: Number, default: 2 }, // 1 admin ; 2 user
        address: String,
        desc: String,
      },
      {
        timestamps: {
          createdAt: "created_at",
          updatedAt: "updated_at",
        },
        toJSON: {
          virtuals: true,
          transform: (doc, ret) => {
            delete ret._id;
            delete ret.__v;
          },
        },
      }
    )
  );

  static LineModel = mongoose.model(
    "line",
    new Schema(
      {
        name: String,
        price: Number,
        time: String,
        from: String,
        to: String,
        date: Date,
        staff: String,
        limit: { type: Number, default: 1000 },
      },
      {
        timestamps: {
          createdAt: "created_at",
          updatedAt: "updated_at",
        },
        toJSON: {
          virtuals: true,
          transform: (doc, ret) => {
            delete ret._id;
            delete ret.__v;
          },
        },
      }
    )
  );

  static StationModel = mongoose.model(
    "station",
    new Schema(
      {
        line_id: String,
        name: String,
        time: String,
        desc: String,
      },
      {
        timestamps: {
          createdAt: "created_at",
          updatedAt: "updated_at",
        },
        toJSON: {
          virtuals: true,
          transform: (doc, ret) => {
            delete ret._id;
            delete ret.__v;
          },
        },
      }
    )
  );

  static BookingModel = mongoose.model(
    "booking",
    new Schema(
      {
        line_id: String,
        user_id: String,
        from: String,
        to: String,
      },
      {
        timestamps: {
          createdAt: "created_at",
          updatedAt: "updated_at",
        },
        toJSON: {
          virtuals: true,
          transform: (doc, ret) => {
            delete ret._id;
            delete ret.__v;
          },
        },
      }
    )
  );

  static MessageModel = mongoose.model(
    "message",
    new Schema(
      {
        line_id: String,
        user_id: String,
        reply_user_id:String,
        message: String,
      },
      {
        timestamps: {
          createdAt: "created_at",
          updatedAt: "updated_at",
        },
        toJSON: {
          virtuals: true,
          transform: (doc, ret) => {
            delete ret._id;
            delete ret.__v;
          },
        },
      }
    )
  );
}

module.exports = Db;
