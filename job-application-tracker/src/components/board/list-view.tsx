"use client";

import React from "react";
import { Column, JobApplication } from "@/types";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ListViewProps {
  filteredJobs: JobApplication[];
  sortedColumns: Column[];
  onOpenDetails: (job: JobApplication) => void;
}

export default function ListView({
  filteredJobs,
  sortedColumns,
  onOpenDetails,
}: ListViewProps) {
  return (
    <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            <tr>
              <th className="px-6 py-3">Role &amp; Company</th>
              <th className="px-6 py-3">Stage</th>
              <th className="px-6 py-3">Location</th>
              <th className="px-6 py-3">Salary</th>
              <th className="px-6 py-3">Tags</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredJobs.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-muted-foreground"
                >
                  No job applications match your filters.
                </td>
              </tr>
            ) : (
              filteredJobs.map((job) => {
                const col = sortedColumns.find((c) => c._id === job.columnId);
                return (
                  <tr
                    key={job._id}
                    onClick={() => onOpenDetails(job)}
                    className="cursor-pointer hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">
                        {job.position}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {job.company}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {col?.name || job.status || "Applied"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {job.location || "—"}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-foreground">
                      {job.salary || "—"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {job.tags && job.tags.length > 0 ? (
                          job.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 text-xs rounded-full bg-muted text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 gap-1 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetails(job);
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Details</span>
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
