import mongoose from "mongoose";

const normalizeDifficulty = (val) => {
  if (typeof val !== "string") return "Medium";
  const v = val.trim().toLowerCase();
  if (v === "easy") return "Easy";
  if (v === "hard") return "Hard";
  return "Medium";
};

const normalizeLevel = (val) => {
  if (typeof val !== "string") return "Fresher";
  const v = val.trim().toLowerCase();
  if (v.includes("inter")) return "Intermediate";
  if (v.includes("adv")) return "Advanced";
  return "Fresher";
};

const moduleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      set: normalizeDifficulty,
      default: "Medium",
    },
    description: {
      type: String,
      default: "Complete this module to master the core concepts.",
    },
    youtube: {
      type: String,
      default: "",
    },
    article: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const roadmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    targetPackage: {
      type: String,
      required: true,
    },
    duration: {
      type: String,
      default: "3 Months",
    },
    level: {
      type: String,
      enum: ["Fresher", "Intermediate", "Advanced"],
      set: normalizeLevel,
      default: "Fresher",
    },
    modules: {
      type: [moduleSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const Roadmap = mongoose.model("Roadmap", roadmapSchema);

export default Roadmap;
