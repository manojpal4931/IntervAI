import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const BASE_URL = "https://googleapis.com" + "/" + "youtube/v3/search";
const YT_WATCH = "https://youtube.com" + "/" + "watch?v=";
const YT_SEARCH = "https://youtube.com" + "/" + "results?search_query=";

const searchVideo = async (topic) => {
  if (!topic?.trim()) return null;

  const cleanTopic = topic.trim();

  try {
    // 1. पहले "Virtual Code" चैनल का वीडियो खोजें
    let { data } = await axios.get(BASE_URL, {
      params: {
        key: process.env.YOUTUBE_API_KEY?.trim(),
        part: "snippet",
        q: "Virtual Code " + cleanTopic,
        maxResults: 3,
        type: "video",
      },
    });

    const virtualCodeVideo = data.items?.find((item) =>
      item.snippet?.channelTitle?.toLowerCase().includes("virtual code")
    );

    if (virtualCodeVideo?.id?.videoId) {
      return {
        title: virtualCodeVideo.snippet.title,
        channel: virtualCodeVideo.snippet.channelTitle,
        url: YT_WATCH + virtualCodeVideo.id.videoId,
      };
    }

    // 2. न मिलने पर सामान्य Tutorial वीडियो खोजें
    ({ data } = await axios.get(BASE_URL, {
      params: {
        key: process.env.YOUTUBE_API_KEY?.trim(),
        part: "snippet",
        q: cleanTopic + " Tutorial",
        maxResults: 1,
        type: "video",
      },
    }));

    if (data.items?.length > 0 && data.items[0]?.id?.videoId) {
      const video = data.items[0];
      return {
        title: video.snippet.title,
        channel: video.snippet.channelTitle,
        url: YT_WATCH + video.id.videoId,
      };
    }

    return {
      title: cleanTopic + " Tutorial",
      channel: "YouTube",
      url: YT_SEARCH + encodeURIComponent(cleanTopic + " Tutorial"),
    };
  } catch (error) {
    console.error(
      "YouTube searchVideo error:",
      error.response?.data?.error?.message || error.message
    );
    return {
      title: cleanTopic + " Tutorial",
      channel: "YouTube",
      url: YT_SEARCH + encodeURIComponent(cleanTopic + " Tutorial"),
    };
  }
};

export default searchVideo;
