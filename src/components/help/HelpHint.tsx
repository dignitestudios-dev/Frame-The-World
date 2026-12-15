"use client";

import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHelpStore } from "@/store/helpStore";

/** Small contextual "?" button. Opens the Help Center pre-filled for a topic. */
export default function HelpHint({
  topic,
  question,
  label,
  className,
}: {
  topic: string;
  question?: string;
  label?: string;
  className?: string;
}) {
  const openHelp = useHelpStore((s) => s.openHelp);
  const q = question ?? `How does ${topic} work?`;
  return (
    <button
      type="button"
      onClick={() => openHelp(q)}
      aria-label={`Help: ${topic}`}
      title="Ask the Help Center"
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-full px-2.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900",
        className,
      )}
    >
      <CircleHelp className="h-[19px] w-[19px]" strokeWidth={1.8} />
      {label && <span className="text-sm font-medium">{label}</span>}
    </button>
  );
}
