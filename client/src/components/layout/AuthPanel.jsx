const AuthPanel = ({ mode = 'login' }) => {
  const isRegister = mode === 'register';

  return (
    <aside className="relative isolate hidden min-h-[34rem] overflow-hidden rounded-2xl bg-gradient-to-br from-crimson-700 via-crimson-700 to-[#671728] p-9 text-white shadow-warm-lg md:flex md:flex-col md:justify-between lg:p-12">
      <img
        src="/images/auth-side.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-[70%] w-[78%] object-cover object-right-bottom opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#3D1120]/95 via-[#3D1120]/90 to-[#3D1120]/80"
      />
      <div className="relative z-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">BloodLink</p>
        <h2 className="mt-8 max-w-sm font-serif text-4xl font-semibold leading-tight">
          {isRegister ? 'There is room for kindness in every community.' : 'A small act can be someone’s turning point.'}
        </h2>
      </div>
      <div className="relative z-20">
        <span aria-hidden="true" className="text-5xl text-white/80">♥</span>
        <blockquote className="mt-4 max-w-sm text-lg leading-7 text-white/90">
          “The smallest gesture can make the biggest difference.”
        </blockquote>
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.16em] text-white/60">
          A community built on care
        </p>
      </div>
    </aside>
  );
};

export default AuthPanel;
