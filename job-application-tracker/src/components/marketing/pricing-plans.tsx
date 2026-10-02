"use client";

import React, { useState } from "react";
import Link from "next/link";

interface Plan {
  id: number;
  name: string;
  price: number;
  activeBg: string;
  activeShadow: string;
  textColor: string;
  heightClass: string;
  icon: React.ReactNode;
  features: string[];
}

const plans: Plan[] = [
  {
    id: 0,
    name: "starter pack",
    price: 29,
    activeBg: "bg-[#6824d6]",
    activeShadow: "shadow-[5px_18px_13px_hsl(263deg_71%_49%_/_43%)]",
    textColor: "text-[#6824d6]",
    heightClass: "h-[23.438rem]",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-[2.188rem] h-[2.188rem] -ml-[0.188rem]"
      >
        <path
          fillRule="evenodd"
          d="M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Zm4.5 7.5a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0v-2.25a.75.75 0 0 1 .75-.75Zm3.75-1.5a.75.75 0 0 0-1.5 0v4.5a.75.75 0 0 0 1.5 0V12Zm2.25-3a.75.75 0 0 1 .75.75v6.75a.75.75 0 0 1-1.5 0V9.75A.75.75 0 0 1 13.5 9Zm3.75-1.5a.75.75 0 0 0-1.5 0v9a.75.75 0 0 0 1.5 0v-9Z"
          clipRule="evenodd"
        />
      </svg>
    ),
    features: ["first advantage", "second advantage", "third advantage"],
  },
  {
    id: 1,
    name: "enterprise pack",
    price: 49,
    activeBg: "bg-[#fe3258]",
    activeShadow: "shadow-[5px_18px_13px_hsl(349deg_99%_60%_/_43%)]",
    textColor: "text-[#fe3258]",
    heightClass: "h-[25.313rem]",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-[2.188rem] h-[2.188rem] -ml-[0.188rem]"
      >
        <path d="M5.25 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM2.25 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM18.75 7.5a.75.75 0 0 0-1.5 0v2.25H15a.75.75 0 0 0 0 1.5h2.25v2.25a.75.75 0 0 0 1.5 0v-2.25H21a.75.75 0 0 0 0-1.5h-2.25V7.5Z" />
      </svg>
    ),
    features: [
      "first advantage",
      "second advantage",
      "third advantage",
      "fourth advantage",
    ],
  },
  {
    id: 2,
    name: "premium pack",
    price: 89,
    activeBg: "bg-[#4ccda7]",
    activeShadow: "shadow-[5px_18px_13px_hsl(162deg_56%_55%_/_43%)]",
    textColor: "text-[#4ccda7]",
    heightClass: "h-[23.438rem]",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="w-[2.188rem] h-[2.188rem] -ml-[0.188rem]"
      >
        <path
          fillRule="evenodd"
          d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z"
          clipRule="evenodd"
        />
      </svg>
    ),
    features: ["first advantage", "second advantage", "third advantage"],
  },
];

export default function PricingPlans() {
  // Card index 1 (Enterprise Pack) is active by default
  const [activeCard, setActiveCard] = useState<number>(1);

  return (
    <section className="flex flex-col items-center justify-center py-20 px-6 w-full overflow-hidden">
      {/* Badge */}
      <span className="inline-block mb-3.5 uppercase tracking-[0.12rem] text-xs font-bold bg-[#ffbb7b] text-[#5c0404] px-[30px] py-[10px] rounded-full">
        choose a right pack
      </span>

      {/* Heading */}
      <h1 className="text-4xl md:text-5xl font-bold capitalize text-center pb-8 md:pb-12 relative text-foreground">
        our flexible{" "}
        <span className="relative inline-block whitespace-nowrap">
          pricing plans
          <svg
            className="absolute -bottom-2.5 left-0 w-full h-3.5 text-[#ffbb7b] -z-10 overflow-visible pointer-events-none"
            viewBox="0 0 1418 125"
            fill="currentColor"
            preserveAspectRatio="none"
          >
            <path d="M1412.29 72.17c-11.04-5.78-20.07-14.33-85.46-25.24-22.37-3.63-44.69-7.56-67.07-11.04-167.11-22.06-181.65-21.24-304.94-30.56C888.78 1.39 822.57 1.1 756.44 0c-46.63-.11-93.27 1.56-139.89 2.5C365.5 13.55 452.86 7.68 277.94 23.15 202.57 33.32 127.38 45.01 52.07 55.69c-11.23 2.41-22.63 4.17-33.71 7.22C6.1 66.33 5.64 66.19 3.89 67.79c-7.99 5.78-2.98 20.14 8.72 17.5 33.99-9.47 32.28-8.57 178.06-29.66 4.26 4.48 7.29 3.38 18.42 3.11 13.19-.32 26.38-.53 39.56-1.12 53.51-3.81 106.88-9.62 160.36-13.95 18.41-1.3 36.8-3.12 55.21-4.7 23.21-1.16 46.43-2.29 69.65-3.4 120.28-2.16 85.46-3.13 234.65-1.52 23.42.99 1.57-.18 125.72 6.9 96.61 8.88 200.92 27.94 295.42 46.12 40.87 7.91 116.67 23.2 156.31 36.78 3.81 1.05 8.28-.27 10.51-3.58 3.17-3.72 2.66-9.7-.78-13.13-3.25-3.12-8.14-3.44-12.18-5.08-17.89-5.85-44.19-12.09-63.67-16.56l26.16 3.28c23.02 3.13 46.28 3.92 69.34 6.75 10.8.96 25.43 1.81 34.34-4.39 2.26-1.54 4.86-2.75 6.21-5.27 2.76-4.59 1.13-11.06-3.59-13.68ZM925.4 23.77c37.64 1.4 153.99 10.85 196.64 14.94 45.95 5.51 91.89 11.03 137.76 17.19 24.25 4.77 74.13 11.21 101.72 18.14-11.87-1.15-23.77-1.97-35.65-3.06-133.46-15.9-266.8-33.02-400.47-47.21Z" />
          </svg>
        </span>
      </h1>

      {/* Cards Container */}
      <div className="mt-12 flex flex-wrap gap-14 justify-center items-end">
        {plans.map((plan) => {
          const isActive = activeCard === plan.id;

          return (
            <div
              key={plan.id}
              className="w-[17.5rem] cursor-pointer relative pl-5 box-content"
              onMouseEnter={() => setActiveCard(plan.id)}
              onClick={() => setActiveCard(plan.id)}
            >
              {/* Outer Card */}
              <div
                className={`relative rounded-[0.625rem] flex items-end p-5 transition-all duration-300 ease-in-out ${
                  plan.heightClass
                } ${
                  isActive
                    ? `${plan.activeBg} ${plan.activeShadow}`
                    : "bg-[#ebecee] dark:bg-zinc-800 shadow-none"
                }`}
              >
                {/* Inner Card */}
                <div className="absolute bottom-[3.75rem] right-5 w-full h-[90%] rounded-[0.625rem] px-[2.188rem] py-[1.875rem] flex flex-col transition-all duration-300 ease-in-out bg-white dark:bg-zinc-900 border border-transparent dark:border-white/10 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.06)] dark:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.5)]">
                  <span className={`flex items-start ${plan.textColor}`}>
                    {plan.icon}
                  </span>

                  <p
                    className={`capitalize font-bold text-base inline-block mt-[0.313rem] mb-[0.938rem] ${plan.textColor}`}
                  >
                    {plan.name}
                  </p>

                  {/* Price */}
                  <div className="relative inline-flex items-start text-zinc-900 dark:text-zinc-100">
                    <span className="text-[1.1rem] mt-[0.625rem] font-medium leading-none">
                      $
                    </span>
                    <span className="text-5xl font-semibold leading-none relative after:content-[''] after:absolute after:left-0 after:-bottom-[1.563rem] after:block after:h-[0.125rem] after:w-full after:bg-[#f5f5f5] dark:after:bg-zinc-800">
                      {plan.price}
                    </span>
                  </div>

                  {/* Features List */}
                  <ul className="m-0 p-0 list-none h-full flex flex-col justify-end gap-2">
                    {plan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="capitalize text-sm text-zinc-600 dark:text-zinc-400"
                      >
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Call to action Link */}
                <Link
                  href="/sign-up"
                  className={`flex items-center capitalize font-bold text-sm transition-colors duration-200 ${
                    isActive ? "text-white" : plan.textColor
                  }`}
                >
                  get started now{" "}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="ml-1.5 w-[1.125rem] h-[1.125rem]"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.97 3.97a.75.75 0 0 1 1.06 0l7.5 7.5a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 1 1-1.06-1.06l6.22-6.22H3a.75.75 0 0 1 0-1.5h16.19l-6.22-6.22a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
