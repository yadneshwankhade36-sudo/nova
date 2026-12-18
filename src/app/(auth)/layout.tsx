export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-nova flex min-h-[70dvh] items-center justify-center py-10">
      <div className="w-full max-w-md">
        <div className="card p-6 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
