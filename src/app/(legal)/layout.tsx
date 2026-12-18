export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-nova py-8">
      <article className="prose-nova mx-auto max-w-3xl rounded-xl2 border border-ink/5 bg-white p-6 shadow-card sm:p-10 [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_li]:mt-1.5 [&_li]:text-sm [&_li]:text-ink/75 [&_p]:mt-3 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-ink/75 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </article>
    </div>
  );
}
