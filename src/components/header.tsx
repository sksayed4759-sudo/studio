import Link from 'next/link';
import { SquadSimLogo } from './squadsim-logo';

export function Header() {
  return (
    <header className="border-b border-white/10">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex h-16 items-center">
          <Link href="/" className="flex items-center gap-3">
            <SquadSimLogo className="h-8 w-8 text-accent" />
            <span className="text-xl font-bold font-headline tracking-tighter text-gray-100">
              SquadSim
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
