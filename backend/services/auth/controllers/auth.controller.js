import { app } from "../config/firebase.js";
import { getAuth } from "firebase-admin/auth";
import User from "../models/user.model.js";
import crypto from "crypto";
import redis from "../../../shared/redis/redis.js";

export const GoogleAuth = async (req, res) => {
    try {
        const { token } = req.body;
        if (!token) {
            return res.status(400).json({ success: false, message: "Token is required" });
        }

        const decoded = await getAuth(app).verifyIdToken(token);

        let user = await User.findOne({ firebaseUid: decoded.uid });

        if (!user) {
            user = await User.create({
                firebaseUid: decoded.uid,
                name: decoded.name || decoded.email.split("@")[0],
                email: decoded.email,
                interviewCoin: 200
            });
        }

        const sessionId = crypto.randomUUID();

        await redis.set(`session:${sessionId}`, JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            interviewCoin: user.interviewCoin
        }), "EX", 7 * 24 * 60 * 60);

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure:true,
            sameSite: "none",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({ success: true, user });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Google auth error",
            error: error.message
        });
    }
};

export const logOut = async (req, res) => {
    try {
        const sessionId = req.cookies?.session;

        if (sessionId) {
            await redis.del(`session:${sessionId}`);
        }

        res.clearCookie("session", {
            httpOnly: true,
            secure: true,
            sameSite: "none"
        });

        return res.status(200).json({
            success: true,
            message: "Logout Successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const useCoins = async (req, res) => {
    try {
        const sessionId = req.cookies?.session;
        if (!sessionId) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }

        const session = await redis.get(`session:${sessionId}`);
        if (!session) {
            return res.status(401).json({ success: false, message: "Session expired, please login again" });
        }

        const sessionData = JSON.parse(session);
        const { coins, action } = req.body;

        if (!coins || isNaN(coins) || Number(coins) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid coins count is required"
            });
        }

        const user = await User.findById(sessionData.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not Found"
            });
        }

        if (user.interviewCoin < Number(coins)) {
            return res.status(403).json({
                success: false,
                message: "Not Enough Interview Coins",
                interviewCoin: user.interviewCoin
            });
        }

        user.interviewCoin -= Number(coins);
        await user.save();

        await redis.set(`session:${sessionId}`, JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            interviewCoin: user.interviewCoin
        }), "EX", 7 * 24 * 60 * 60);

        return res.status(200).json({
            success: true,
            message: "Interview Coins Updated successfully",
            action,
            interviewCoin: user.interviewCoin
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const addCoins = async (req, res) => {
    try {
        const secret = req.headers["x-internal-secret"];
        if (!secret || secret !== process.env.INTERNAL_SECRET) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: Direct access not allowed",
            });
        }

        const { userId, coins, sessionId } = req.body;

        if (!userId || !coins || isNaN(coins) || Number(coins) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid userId and coins are required",
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $inc: { interviewCoin: Number(coins) } },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (sessionId) {
            const existingSession = await redis.get(`session:${sessionId}`);
            if (existingSession) {
                await redis.set(`session:${sessionId}`, JSON.stringify({
                    userId: user._id,
                    name: user.name,
                    email: user.email,
                    interviewCoin: user.interviewCoin
                }), "EX", 7 * 24 * 60 * 60);
            }
        }

        return res.status(200).json({
            success: true,
            message: "Coins added successfully",
            user,
            interviewCoin: user.interviewCoin,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
