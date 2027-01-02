import { useRouteError, Link } from "react-router-dom";

const RouteErrorPage = () => {
  const error = useRouteError();
  const isRouteError = Boolean(error?.status);
  const status = error?.status ?? (isRouteError ? 404 : "Oops");
  const statusText = isRouteError
    ? (error?.statusText || "Page Not Found")
    : "Something went wrong";
  const description = isRouteError
    ? "The page or dish you're looking for doesn't exist or is currently unavailable."
    : "A temporary display glitch occurred. Reloading the page usually fixes it right away.";

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-8 text-center shadow-sm border border-slate-200">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 mb-4">
          <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
        </div>
        <p className="text-4xl sm:text-5xl font-black text-red-600">{status}</p>
        <h1 className="mt-2 text-xl font-bold text-slate-900">{statusText}</h1>
        <p className="mt-2 text-xs text-slate-500 leading-relaxed">{description}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!isRouteError && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-red-700 active:scale-95 cursor-pointer"
            >
              Reload Page
            </button>
          )}
          <Link
            to="/"
            className={`rounded-lg px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition active:scale-95 ${
              isRouteError
                ? "bg-red-600 text-white shadow-sm hover:bg-red-700"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Back to Food Menu
          </Link>
          {isRouteError && (
            <button
              type="button"
              onClick={() => window.history.back()}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 transition hover:bg-slate-50 active:scale-95 cursor-pointer"
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default RouteErrorPage;
