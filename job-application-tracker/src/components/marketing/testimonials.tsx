"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatarBg: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "The visual Kanban board transformed how I approach my job search. I went from chaotic spreadsheets to landing 3 competitive offers.",
    author: "Max Powerlift",
    role: "Senior Software Engineer",
    avatarBg: "bg-rose-500/20 text-rose-600 dark:text-rose-400",
  },
  {
    quote:
      "Fantastic facilities and a real sense of control. The interview tracking stages kept me organized and prepared for every recruiter call.",
    author: "Gina Sprintwell",
    role: "Product Designer",
    avatarBg: "bg-purple-500/20 text-purple-600 dark:text-purple-400",
  },
  {
    quote:
      "After just three weeks my interview callbacks were streamlined and my confidence skyrocketed. The personalized tracking makes all the difference.",
    author: "Brock Ironson",
    role: "Frontend Developer",
    avatarBg: "bg-sky-500/20 text-sky-600 dark:text-sky-400",
  },
  {
    quote:
      "Clean, modern tracker, smart stage management, and effortless follow-ups. I finally fixed the hassle of losing track of recruiter emails.",
    author: "Felicity Flexor",
    role: "Full Stack Engineer",
    avatarBg: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
  },
  {
    quote:
      "Tracking 60+ applications across different job boards was overwhelming until I found this. Cut my application management time in half.",
    author: "Tommy Touchdown",
    role: "DevOps Engineer",
    avatarBg: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  },
  {
    quote:
      "Great variety of board customization, flexible notes, and clear status columns. Highly recommend to anyone actively hunting for a job.",
    author: "Sofia Martinez",
    role: "Engineering Manager",
    avatarBg: "bg-pink-500/20 text-pink-600 dark:text-pink-400",
  },
  {
    quote:
      "I joined to keep track of technical interviews and stayed for how easy it makes everything. Real results, zero clutter — exactly what I needed.",
    author: "Benny Benchpress",
    role: "Data Analyst",
    avatarBg: "bg-indigo-500/20 text-indigo-600 dark:text-indigo-400",
  },
];

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState<number>(3);
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(true);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  }, []);

  useEffect(() => {
    if (!isAutoPlay) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlay, nextSlide]);

  return (
    <section
      className="relative w-full py-24 px-4 overflow-hidden bg-background border-t border-border"
      onMouseEnter={() => setIsAutoPlay(false)}
      onMouseLeave={() => setIsAutoPlay(true)}
      aria-label="Testimonials"
    >
      {/* Background glow using project primary color */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-primary/5 dark:bg-primary/10 blur-3xl pointer-events-none rounded-full" />

      <div className="relative mx-auto max-w-5xl flex flex-col items-center text-center">
        {/* Section Badge matching project theme */}
        <div className="inline-flex items-center gap-2 mb-4 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold uppercase tracking-wider">
          <Star className="w-3.5 h-3.5 fill-primary" />
          What others say...
        </div>

        {/* Heading */}
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-foreground mb-4">
          Loved by ambitious job seekers
        </h2>
        <p className="text-muted-foreground max-w-2xl text-base md:text-lg mb-12">
          Discover how professionals organize their job hunt, ace their
          interviews, and land their dream roles faster.
        </p>

        {/* Carousel Viewport */}
        <div className="relative w-full max-w-3xl min-h-[260px] flex items-center justify-center">
          {testimonials.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            const isPrev =
              idx === (currentIndex - 1 + testimonials.length) % testimonials.length;
            const isNext = idx === (currentIndex + 1) % testimonials.length;

            let positionClasses = "opacity-0 scale-90 pointer-events-none hidden";
            if (isCurrent) {
              positionClasses =
                "opacity-100 scale-100 z-20 shadow-xl border-primary/20 dark:border-primary/30";
            } else if (isPrev) {
              positionClasses =
                "hidden md:flex opacity-40 scale-95 -translate-x-12 z-10 blur-[1px]";
            } else if (isNext) {
              positionClasses =
                "hidden md:flex opacity-40 scale-95 translate-x-12 z-10 blur-[1px]";
            }

            return (
              <div
                key={idx}
                className={`w-full max-w-2xl p-8 md:p-10 rounded-2xl bg-card border text-card-foreground transition-all duration-500 ease-out flex flex-col justify-between ${
                  isCurrent ? "relative" : "absolute"
                } ${positionClasses}`}
              >
                {/* Decorative Quote Icon in Primary Accent */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-1 text-primary">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-primary" />
                    ))}
                  </div>
                  <Quote className="w-8 h-8 text-primary/30" />
                </div>

                {/* Quote body */}
                <p className="text-lg md:text-xl font-medium leading-relaxed text-foreground mb-6 text-left">
                  “{item.quote}”
                </p>

                {/* Author & role */}
                <div className="flex items-center gap-3 pt-4 border-t border-border text-left">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${item.avatarBg}`}
                  >
                    {item.author
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm md:text-base text-foreground">
                      {item.author}
                    </h4>
                    <p className="text-xs md:text-sm text-muted-foreground">
                      {item.role}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Carousel Controls: Navigation Buttons & Pagination Indicators */}
        <div className="mt-8 flex items-center justify-center gap-6">
          {/* Previous Button */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-card border border-border text-foreground hover:bg-primary hover:text-white dark:hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Markers / Dots Indicator */}
          <div className="flex items-center gap-2">
            {testimonials.map((_, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to testimonial ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    active
                      ? "w-8 bg-primary"
                      : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"
                  }`}
                />
              );
            })}
          </div>

          {/* Next Button */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-full flex items-center justify-center bg-card border border-border text-foreground hover:bg-primary hover:text-white dark:hover:text-white transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
