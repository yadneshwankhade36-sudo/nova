import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const styles = {
  error: "border-error/30 bg-error/5 text-error",
  success: "border-success/30 bg-success/5 text-success",
  info: "border-ink/15 bg-canvas text-ink",
} as const;

const icons = { error: AlertCircle, success: CheckCircle2, info: Info } as const;

export function Alert({ kind = "info", children }: { kind?: keyof typeof styles; children: React.ReactNode }) {
  const Icon = icons[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${styles[kind]}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}
