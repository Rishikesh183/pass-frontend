import { Link } from 'react-router-dom';
import { Copy, Lock, MonitorSmartphone, ArrowRight } from 'lucide-react';
import { buttonVariants } from './ui/button';

const features = [
  { icon: Lock, title: 'Encrypted before saving', text: 'Passwords are encrypted before they leave your browser.' },
  { icon: Copy, title: 'One-click copy', text: 'Copy a username or password without ever revealing it on screen.' },
  { icon: MonitorSmartphone, title: 'Any device', text: 'Sign in from your phone or laptop and your vault is there.' },
];

const Landing = () => (
  <main className="container flex-1 py-16 sm:py-24">
    <section className="mx-auto max-w-2xl text-center">
      <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
        <Lock size={14} aria-hidden="true" /> Your personal vault
      </p>
      <h1 className="text-4xl font-extrabold tracking-tight [text-wrap:balance] sm:text-5xl">
        Every password, in one safe place.
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-muted [text-wrap:pretty]">
        Stop reusing passwords. Save each login once, generate strong new ones, and copy them whenever you need them.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/sign-up" className={buttonVariants({ size: 'lg' })}>
          Create free account <ArrowRight aria-hidden="true" />
        </Link>
        <Link to="/sign-in" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
          I already have an account
        </Link>
      </div>
    </section>

    <ul className="mx-auto mt-16 grid max-w-4xl gap-4 sm:grid-cols-3">
      {/* eslint-disable-next-line no-unused-vars -- Icon is used as a JSX tag */}
      {features.map(({ icon: Icon, title, text }) => (
        <li key={title} className="card p-5">
          <span className="mb-3 grid size-10 place-items-center rounded-md bg-primary-soft text-primary" aria-hidden="true">
            <Icon size={20} />
          </span>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted">{text}</p>
        </li>
      ))}
    </ul>
  </main>
);

export default Landing;
