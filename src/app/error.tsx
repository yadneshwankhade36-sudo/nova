"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-nova flex min-h-[60dvh] flex-col items-center justify-center py-16 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-muted">Something went wrong</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">We hit a snag loading this page.</h1>
      <p className="mt-2 max-w-md text-sm text-muted">{error.message || "An unexpected error occurred."}</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
