import React, { useState } from 'react';
import { motion } from "motion/react";
import { useNavigate } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';
import { GiTwoCoins } from 'react-icons/gi';
import PricingCard from '../components/roadmap/PricingCard';
import api from "../utils/axios";

const plans = [
  {
    title: "Free",
    price: "Free",
    coins: 150,
    button: "Claimed Coins",
    popular: false,
    disabled: true,
    features: [
      "150 Interview Coins",
      "Resume Builder",
      "Resume Scorer",
      "Roadmap Generator"
    ],
  },
  {
    title: "Starter",
    price: "199",
    coins: 300,
    button: "Buy Now",
    popular: true,
    disabled: false,
    features: [
      "300 Interview Coins",
      "Unlimited Resume Score",
      "Unlimited Roadmaps",
      "Priority AI Response",
    ],
  },
];

function Billing({ user, setUser }) {
  const [showMenu, setShowMenu] = useState(false);
  const navigate = useNavigate();

  const handlePayment = async (plan) => {
    if (plan.disabled) return;
    try {
      const result = await api.post("/api/billing/create", {
        planId: plan.title.toLowerCase(),
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: result.data.order.amount,
        currency: result.data.order.currency,
        name: "IntervAI",
        description: `${plan.title} - ${plan.coins} Interview Coins`,
        order_id: result.data.order.id,

        handler: async (response) => {
          try {
            const verifyRes = await api.post("/api/billing/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyRes.data?.user && setUser) {
              setUser(verifyRes.data.user);
            } else if (setUser) {
              setUser((prev) => ({
                ...prev,
                interviewCoin: (prev?.interviewCoin || 0) + plan.coins,
              }));
            }
          } catch (err) {
            console.log("Verify error:", err);
          }
        },

        theme: {
          color: "#000000",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.log("Payment error:", error);
    }
  };

  return (
    <div>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="sticky top-0 z-20 border-b border-black/[0.06] bg-white/70 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div
            onClick={() => navigate("/dashboard")}
            className="flex cursor-pointer items-center gap-2 group"
          >
            <span className="text-base font-black tracking-tight bg-gradient-to-r from-black via-neutral-700 to-black bg-clip-text text-transparent group-hover:opacity-80 transition-opacity">
              IntervAI
            </span>
            <div className="h-4 w-[1px] bg-black/10 hidden sm:block"></div>
            <span className="hidden rounded-full bg-black/[0.04] border border-black/[0.03] px-2.5 py-0.5 text-[10px] font-semibold text-black/60 sm:block uppercase tracking-wider">
              Interview Coins
            </span>
          </div>

          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 text-black/60 transition hover:border-black/35 hover:text-[#0A0A0A]"
          >
            {showMenu ? <FiX size={16} /> : <FiMenu size={16} />}
          </button>

          {showMenu && (
            <>
              <div
                onClick={() => setShowMenu(false)}
                className="fixed inset-0 z-30 bg-black/20 lg:hidden"
              />

              <div className="absolute right-1 top-12 z-40 w-[240px] max-w-[calc(100vw-2px)] rounded-xl overflow-hidden bg-[#000000]/90 backdrop-blur-2xl border border-white/10 p-3.5 shadow-[0_8px_32px_rgba(0,0,0,0.25)]">
                <div className="absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent pointer-events-none" />

                <div className="relative flex items-center gap-2 border-b border-white/10 pb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-500/15 border border-yellow-400/20">
                    <GiTwoCoins className="text-yellow-400 text-sm" />
                  </div>

                  <div>
                    <p className="text-[10px] text-white/40">Available Coins</p>
                    <h3 className="text-lg font-bold text-white">
                      {user?.interviewCoin ?? 0}
                    </h3>
                  </div>
                </div>

                <div className="relative mt-3.5 space-y-1.5">
                  {[
                    { title: "Resume Builder", coin: "-10" },
                    { title: "Resume Scorer", coin: "-10" },
                    { title: "Roadmap Generator", coin: "-20" },
                    { title: "AI Interview", coin: "-50" },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between rounded-lg bg-white/5 border border-white/[0.08] px-2.5 py-1.5"
                    >
                      <span className="text-xs text-white/70">{item.title}</span>
                      <span className="text-xs font-bold text-red-400">
                        {item.coin}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="relative mt-3.5 rounded-lg border border-violet-400/20 bg-violet-500/10 p-2.5">
                  <p className="text-[10px] leading-4 text-violet-300">
                    Every AI feature uses Interview Coins. Buy more Coins anytime
                    to continue using Resume Builder, Resume Scorer, AI Interview,
                    and Roadmap Generator.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.nav>

      <div className="mx-auto max-w-4xl px-4 py-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#0A0A0A]">Interview Coins</h1>
          <p className="mt-2 text-sm text-black/45">
            Use coins for Resume Scoring, Resume Builder, AI Interview, and
            Roadmap Generation.
          </p>
        </div>

        <div className="mt-8 grid place-items-center gap-3 md:grid-cols-2">
          {plans.map((item) => (
            <PricingCard
              key={item.title}
              {...item}
              onBuy={() => handlePayment(item)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Billing;
