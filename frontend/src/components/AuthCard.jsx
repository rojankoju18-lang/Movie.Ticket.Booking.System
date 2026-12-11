export default function AuthCard({ title, subtitle, children }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-6 py-12">
      <section className="w-full rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-4xl font-extrabold text-velvet">{title}</h1>
        {subtitle && <p className="mt-2 text-dim">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </section>
    </main>
  );
}