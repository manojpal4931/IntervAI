import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import llm from "../configs/llm.js";
import searchVideo from "../configs/youtube.js";

const resourceAgent = async (state) => {
  try {
    const roadmap = { ...state.roadmap };

    if (!roadmap.modules || !Array.isArray(roadmap.modules)) {
      return { roadmap };
    }

    const moduleTitles = roadmap.modules
      .map((module) => module.title)
      .join("\n");

    const docsResponse = await llm.invoke([
      new SystemMessage(`
You are an expert software engineer.

For every module below return the official documentation URL.

Rules:
1. Prefer official documentation URLs.
2. If official documentation does not exist, return the best learning article URL.
3. Return ONLY valid JSON.
4. Do not explain anything.
5. Keep the exact same module title.

Return format:
[
  {
    "title": "",
    "article": "https://..."
  }
]`),
      new HumanMessage(`Modules:\n${moduleTitles}`),
    ]);

    let docs = [];
    try {
      const cleanedJson = docsResponse.content
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      docs = JSON.parse(cleanedJson);
    } catch (parseError) {
      console.error("Failed to parse LLM JSON in resourceAgent:", parseError);
      docs = [];
    }

    const docsMap = new Map();
    docs.forEach((item) => {
      if (item?.title) {
        docsMap.set(item.title.toLowerCase().trim(), item.article || "");
      }
    });

    roadmap.modules = await Promise.all(
      roadmap.modules.map(async (module) => {
        const video = await searchVideo(module.title);
        console.log("👉 Video Output for", module.title, ":", video);

        const article = docsMap.get(module.title.toLowerCase().trim()) || "";

        return {
          ...module,
          youtube: video?.url || "",
          article,
        };
      })
    );

    return { roadmap };
  } catch (error) {
    console.error("Error in resourceAgent:", error);
    return { roadmap: state.roadmap };
  }
};

export default resourceAgent;
