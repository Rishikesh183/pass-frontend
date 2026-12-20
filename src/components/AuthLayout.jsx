import { Check } from 'lucide-react';

const points = ['Encrypted before saving', 'Built-in strong password generator', 'Copy logins in one click'];

/** Shared shell for the Clerk sign-in / sign-up pages. */
const AuthLayout = ({ title, subtitle, children }) => (
  <main className="container grid flex-1 items-center gap-10 py-10 md:grid-cols-2 md:py-16">
    <section className="hidden md:block">
      <h1 className="text-3xl font-extrabold tracking-tight [text-wrap:balance] lg:text-4xl">{title}</h1>
      <p className="mt-3 max-w-md text-lg text-muted">{subtitle}</p>
      <ul className="mt-8 space-y-3">
        {points.map((p) => (
          <li key={p} className="flex items-center gap-3">
            <span className="grid size-6 place-items-center rounded-full bg-primary-soft text-primary" aria-hidden="true">
              <Check size={14} />
            </span>
            {p}
          </li>
        ))}
      </ul>
    </section>

    <section className="flex flex-col items-center">
      <h1 className="mb-6 text-center text-2xl font-bold md:hidden">{title}</h1>
      {children}
    </section>
  </main>
);

export default AuthLayout;
