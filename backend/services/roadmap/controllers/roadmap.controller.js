import graph from "../graph/roadmap.graph.js";
import Roadmap from "../models/roadmap.model.js";
import redis from "../../../shared/redis/redis.js";

export const generateRoadmap = async (req, res) => {
  try {
    const {
      role,
      targetPackage,
      targetPakage,
      useResume = false,
      resume,
    } = req.body;

    const finalPackage = targetPackage || targetPakage;
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: User ID missing",
      });
    }

    if (!role || !finalPackage) {
      return res.status(400).json({
        success: false,
        message: "role and target Package are required",
      });
    }

    if (useResume && !resume) {
      return res.status(400).json({
        success: false,
        message: "Resume data is required.",
      });
    }

    const result = await graph.invoke({
      role: role.trim(),
      targetPakage: finalPackage,
      targetPackage: finalPackage,
      useResume,
      resume,
    });

    const roadmapData = result?.roadmap || {};

    const roadmap = await Roadmap.create({
      ...roadmapData,
      userId,
      role: role.trim(),
      targetPackage: finalPackage,
    });

    await redis.set(
      `roadmap:${userId}:${roadmap._id}`,
      JSON.stringify(roadmap),
      "EX",
      60 * 60
    );
    await redis.del(`userRoadmaps:${userId}`);

    return res.status(201).json({
      success: true,
      message: "Roadmap generated successfully.",
      data: roadmap,
    });
  } catch (error) {
    console.error("Generate Roadmap Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllRoadmap = async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const cache = await redis.get(`userRoadmaps:${userId}`);

    if (cache) {
      return res.status(200).json({
        success: true,
        data: JSON.parse(cache),
      });
    }
    const roadmaps = await Roadmap.find({ userId }).sort({ createdAt: -1 });

    await redis.set(
      `userRoadmaps:${userId}`,
      JSON.stringify(roadmaps),
      "EX",
      60 * 60
    );
    return res.status(200).json({
      success: true,
      data: roadmaps,
    });
  } catch (error) {
    console.error("Get All Roadmap Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getRoadmapbyId = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.headers["x-user-id"];

    const cache = await redis.get(`roadmap:${userId}:${id}`);
    if (cache) {
      return res.json({
        success: true,
        fromCache: true,
        data: JSON.parse(cache),
      });
    }

    const roadmap = await Roadmap.findOne({
      _id: id,
      userId: userId,
    });

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Roadmap not found",
      });
    }

    await redis.set(
      `roadmap:${userId}:${id}`,
      JSON.stringify(roadmap),
      "EX",
      60 * 60
    );

    return res.json({
      success: true,
      fromCache: false,
      data: roadmap,
    });
  } catch (error) {
    console.error("Get Roadmap By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
