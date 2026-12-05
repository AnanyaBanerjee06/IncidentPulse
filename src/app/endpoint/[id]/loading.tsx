export default function EndpointLoading() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl animate-pulse">
        <div className="h-4 w-32 rounded bg-slate-800" />
        <div className="mt-6 h-8 w-64 rounded bg-slate-800" />
        <div className="mt-2 h-4 w-96 rounded bg-slate-900" />

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl border border-slate-800 bg-slate-900/60 p-5"
            />
          ))}
        </div>

        <div className="mt-6 h-48 rounded-xl border border-slate-800 bg-slate-900/60" />
      </div>
    </main>
  );
}