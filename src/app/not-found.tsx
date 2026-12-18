import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-nova flex min-h-[60dvh] flex-col items-center justify-center py-16 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-muted">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">This page went out of stock.</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">The page you are looking for does not exist or has moved.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/shop" className="btn-outline">Browse the shop</Link>
      </div>
    </div>
  );
}
