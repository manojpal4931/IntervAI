import React from "react";
import { motion } from "motion/react";
import { FiCheckCircle, FiClock, FiMap, FiTarget, FiX } from "react-icons/fi";
import ModuleCard from "./ModuleCard";

function RoadmapResult({ roadmap, onClear }) {
  if (!roadmap) return null;

  const title =
    roadmap.title ||
    (roadmap.role ? `${roadmap.role} Roadmap` : "Developer Roadmap");
  const target = roadmap.targetPakage || roadmap.targetPackage || "20 LPA";
  const modules = Array.isArray(roadmap.modules) ? roadmap.modules : [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 sm:p-7 mb-5 shadow-[0_8px_32px_rgba(0,0,0,0.22)] text-white"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />

        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer absolute top-5 right-5 text-white/40 hover:text-white transition-colors"
        >
          <FiX size={16} />
        </button>

        <p className="text-[11px] font-semibold uppercase tracking-widest text-white/45">
          YOUR ROADMAP
        </p>

        <h2 className="mt-1.5 text-xl sm:text-2xl font-bold text-white">
          {title}
        </h2>

        <p className="mt-1.5 text-xs sm:text-sm text-white/60">
          Target:{" "}
          <span className="font-semibold text-violet-400">{target}</span>
        </p>

        <div className="relative mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            {
              icon: FiTarget,
              label: "Difficulty",
              value: roadmap.level || "Intermediate",
            },
            {
              icon: FiClock,
              label: "Duration",
              value: roadmap.duration || "12 Months",
            },
            {
              icon: FiCheckCircle,
              label: "Modules",
              value: `${modules.length} topics`,
            },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="rounded-xl p-3 bg-white/5 border border-white/8"
            >
              <div className="flex items-center gap-1.5 mb-1">
                <Icon size={11} className="text-white/30" />
                <span className="text-xs text-white/30">{label}</span>
              </div>
              <p className="text-sm font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="mb-4">
        <p className="text-xs text-black/40 font-semibold uppercase tracking-widest mb-3 flex items-center gap-2">
          <FiMap size={12} />
          Learning Modules
        </p>
        <div className="flex flex-col gap-2">
          {modules.map((m, i) => (
            <ModuleCard key={m._id || m.title || i} mod={m} index={i} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default RoadmapResult;
