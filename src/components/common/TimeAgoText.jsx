"use client";

import { useEffect, useState } from "react";
import { ConvertDateToDaysAgo } from "@/modules/utilities";

export default function TimeAgoText({ date, className = "" }) {
  const [mounted, setMounted] = useState(false);
  const [timeAgo, setTimeAgo] = useState("");

  useEffect(() => {
    setMounted(true);
    setTimeAgo(ConvertDateToDaysAgo(date));
  }, [date]);

  // Prevent hydration mismatch by showing placeholder during SSR
  if (!mounted) {
    return <span className={className}>loading...</span>;
  }

  return <span className={className}>{timeAgo}</span>;
}
