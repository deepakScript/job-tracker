"use client";

import { Column, JobApplication } from "@/types";

export function useCSVExport(
  filteredJobs: JobApplication[],
  sortedColumns: Column[]
) {
  function handleExportCSV() {
    const headers = [
      "Company",
      "Position",
      "Stage",
      "Location",
      "Salary",
      "Job URL",
      "Tags",
      "Notes",
    ];

    const rows = filteredJobs.map((j) => {
      const colName =
        sortedColumns.find((c) => c._id === j.columnId)?.name || j.status || "";
      return [
        `"${(j.company || "").replace(/"/g, '""')}"`,
        `"${(j.position || "").replace(/"/g, '""')}"`,
        `"${colName.replace(/"/g, '""')}"`,
        `"${(j.location || "").replace(/"/g, '""')}"`,
        `"${(j.salary || "").replace(/"/g, '""')}"`,
        `"${(j.jobUrl || "").replace(/"/g, '""')}"`,
        `"${(j.tags?.join(", ") || "").replace(/"/g, '""')}"`,
        `"${(j.notes || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `job-applications-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return { handleExportCSV };
}
