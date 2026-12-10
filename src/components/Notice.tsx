import { AlertTriangle, Info } from "lucide-react";

export function Notice({
  title,
  children,
  tone = "warn",
}: {
  title?: string;
  children: React.ReactNode;
  tone?: "warn" | "info";
}) {
  const Icon = tone === "warn" ? AlertTriangle : Info;
  return (
    <div
      role={tone === "warn" ? "alert" : "status"}
      className={`flex gap-3 rounded-2xl border p-4 ${
        tone === "warn"
          ? "border-gold/50 bg-gold-soft text-fg"
          : "border-brand/30 bg-brand-soft text-fg"
      }`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone === "warn" ? "text-gold" : "text-brand"}`} />
      <div className="space-y-1 text-[0.95rem]">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}
