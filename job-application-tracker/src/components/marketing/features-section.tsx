import React from "react";
import { Briefcase, CheckCircle2, TrendingUp } from "lucide-react";

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const features: Feature[] = [
  {
    icon: <Briefcase className="h-5 w-5 text-primary" />,
    title: "Organize Applications",
    description:
      "Create custom boards and columns to track your job applications at every stage of the process.",
  },
  {
    icon: <TrendingUp className="h-5 w-5 text-primary" />,
    title: "Track Progress",
    description:
      "Monitor your application status from applied to interview to offer with visual Kanban boards.",
  },
  {
    icon: <CheckCircle2 className="h-5 w-5 text-primary" />,
    title: "Stay Organized",
    description:
      "Never lose track of an application. Keep all your job search information in one centralized place.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="border-t border-border bg-background py-16 md:py-20">
      {/* Constrained container so it doesn't stretch edge-to-edge */}
      <div className="mx-auto max-w-4xl px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="flex flex-col rounded-xl border border-border/70 bg-card/50 p-6 transition-all duration-200 hover:border-primary/30 hover:bg-card hover:shadow-sm"
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                {feature.icon}
              </div>
              <h3 className="mb-2 text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
