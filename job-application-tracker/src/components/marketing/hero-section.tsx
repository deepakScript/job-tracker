import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="container mx-auto px-4 py-24 md:py-32">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-foreground mb-6 text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">
          A better way to track your job application.
        </h1>
        <p className="text-muted-foreground mb-10 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          Capture, organize, and manage your job search in one place.
        </p>
        <div className="flex flex-col items-center gap-4">
          <Button size="lg" className="h-12 px-8 text-lg font-medium shadow-md hover:shadow-lg transition-all" asChild>
            <Link href="/sign-up">
              Start tracking for free <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground">
            Free forever. No credit card required.
          </p>
        </div>
      </div>
    </section>
  );
}
