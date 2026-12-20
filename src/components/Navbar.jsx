import { SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { buttonVariants } from './ui/button';

const Navbar = () => (
  <header className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] backdrop-blur">
    <nav className="container flex h-16 items-center justify-between" aria-label="Main">
      <Link to="/" className="flex items-center gap-2 rounded-sm text-lg font-bold tracking-tight">
        <ShieldCheck className="text-primary" size={24} aria-hidden="true" />
        Password Manager
      </Link>

      <SignedOut>
        <div className="flex items-center gap-2">
          <Link to="/sign-in" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Sign in</Link>
          <Link to="/sign-up" className={buttonVariants({ size: 'sm' })}>Get started</Link>
        </div>
      </SignedOut>
      <SignedIn>
        <UserButton />
      </SignedIn>
    </nav>
  </header>
);

export default Navbar;
