import React from "react";
import { Train } from "lucide-react";

export function Brand({ size = "md", inverse = false }) {
  const text = inverse ? "text-white" : "text-slate-900";
  const sub = inverse ? "text-blue-100" : "text-slate-500";
  const iconBg = inverse ? "bg-white/10 ring-1 ring-white/20" : "bg-blue-600";
  const iconColor = inverse ? "text-white" : "text-white";
  const big = size === "lg";
  return (
    <div className="flex items-center gap-3" data-testid="brand-logo">
      <div className={`${iconBg} ${big ? "h-11 w-11" : "h-9 w-9"} rounded-md flex items-center justify-center`}>
        <Train className={`${iconColor} ${big ? "h-6 w-6" : "h-5 w-5"}`} />
      </div>
      <div className="leading-tight">
        <div className={`${text} ${big ? "text-xl" : "text-base"} font-semibold tracking-tight`}>
          PlatformPass
        </div>
        <div className={`${sub} text-[11px] uppercase tracking-wider font-medium`}>
          Concept Prototype • Not affiliated with IRCTC
        </div>
      </div>
    </div>
  );
}

export default Brand;
