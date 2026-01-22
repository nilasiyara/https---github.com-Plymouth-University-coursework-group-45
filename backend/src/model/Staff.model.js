import mongoose from "mongoose";

const staffSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    department: {
      type: String,
      enum: ["manager", "receptionist", "housekeeping", "chef"],
      required: true
    },

    salary: {
      type: Number,
      required: true
    },

    joinedDate: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model("Staff", staffSchema);
