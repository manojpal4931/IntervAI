import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FiChevronDown, FiClock, FiPlayCircle, FiBookOpen } from "react-icons/fi";

function ModuleCard({ mod, index }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!mod) return null;

  const title = mod.title || mod.name || `Module ${index + 1}`;
  const level = mod.difficulty || mod.level || "Easy";
  const levelColor =
    level.toLowerCase() === "easy"
      ? "text-emerald-400"
      : level.toLowerCase() === "medium"
      ? "text-violet-400"
      : "text-rose-400";

  const description =
    mod.description ||
    mod.summary ||
    mod.overview ||
    `Learn core concepts and practical implementation of ${title}.`;

  // 1. सही YouTube URL (पूरे पाथ के साथ)
  const rawYoutube =
    mod.youtubeUrl || mod.youtubeLink || mod.videoUrl || mod.youtube || mod.video;

  let youtubeUrl = "";
  if (rawYoutube && typeof rawYoutube === "string" && rawYoutube.startsWith("http")) {
    youtubeUrl = rawYoutube
      .replace("youtube.comwatch", "youtube.com")
      .replace("youtube.comresults", "youtube.com");
  } else {
    const query = encodeURIComponent(`${title} tutorial`);
    youtubeUrl = "https://youtube.com" + query;
  }

  // 2. सही Google Article URL (पूरे पाथ के साथ)
  const rawArticle =
    mod.articleUrl ||
    mod.articleLink ||
    mod.docUrl ||
    mod.docs ||
    mod.article ||
    mod.resourceUrl;

  let articleUrl = "";
  if (rawArticle && typeof rawArticle === "string" && rawArticle.startsWith("http")) {
    articleUrl = rawArticle;
  } else {
    const query = encodeURIComponent(`${title} tutorial article`);
    articleUrl = "https://google.com" + query;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="relative overflow-hidden bg-[#141416] border border-white/10 rounded-xl text-white shadow-[0_4px_20px_rgba(0,0,0,0.25)] transition-colors hover:border-white/20"
    >
      {/* मुख्य हेडर */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => e.key === "Enter" && setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer select-none"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#1e1e22] border border-white/10 flex items-center justify-center shrink-0">
            <span className={`text-xs font-bold ${levelColor}`}>
              {index + 1}
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="text-[15px] font-medium text-white truncate">
              {title}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5 text-white/40 text-xs">
              <FiClock size={11} />
              <span>{mod.duration || "1 Month"}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-3">
          <span className={`text-xs font-medium ${levelColor}`}>{level}</span>
          <FiChevronDown
            size={15}
            className={`text-white/40 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {/* खुलने वाला हिस्सा */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/[0.08]"
          >
            <div className="px-5 py-4 space-y-3.5 relative z-10">
              <p className="text-xs sm:text-[13px] text-white/60 leading-relaxed">
                {description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#2a1719] border border-red-500/20 text-[#f87171] hover:bg-[#381d20] hover:border-red-500/40 transition-all"
                >
                  <FiPlayCircle size={13} />
                  <span>Watch Tutorial</span>
                </a>

                <a
                  href={articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#222226] border border-white/10 text-white/75 hover:bg-[#2c2c31] hover:text-white transition-all"
                >
                  <FiBookOpen size={13} />
                  <span>Read Article</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default ModuleCard;
