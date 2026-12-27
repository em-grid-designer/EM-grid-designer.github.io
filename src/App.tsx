import { useEffect, useState } from 'react';
import { Designer } from './designer/Designer.tsx';
import { AboutPage, HomePage } from './pages/Pages.tsx';
import { ProtocolPage } from './pages/ProtocolPage.tsx';
import { HelpPage } from './pages/HelpPage.tsx';
import { ExperiencesPage } from './pages/ExperiencesPage.tsx';
import { ROUTES, href, useRoute } from './pages/routes.ts';
import type { DesignSpec } from './engine/index.ts';
import { Logo } from './components/Logo.tsx';
import { specFromHash } from './designer/specLink.ts';
import { ThemeToggle } from './components/ThemeToggle.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';

export function App() {
  const route = useRoute();
  // A design handed to the Designer from "Help me choose" (key forces a fresh Designer).
  // A design handed over in the link (#/designer?spec=…, from "Help me choose" or the home gallery)
  // is read like "Load design"; a damaged link shows an error over the default design.
  const [seed, setSeed] = useState<{ key: number; spec?: DesignSpec; error?: string }>({ key: 0 });
  useEffect(() => {
    const take = () => {
      const got = specFromHash(window.location.hash);
      if (!got || route !== '/designer') return;
      setSeed((s) => ('spec' in got ? { key: s.key + 1, spec: got.spec } : { key: s.key + 1, error: `Could not open the design from the link: ${got.error}` }));
      // Drop the spec from the address, so later edits are not mistaken for the linked design.
      history.replaceState(null, '', window.location.pathname + window.location.search + href('/designer'));
    };
    take();
    window.addEventListener('hashchange', take);
    return () => window.removeEventListener('hashchange', take);
  }, [route]);
  const openInDesigner = (spec: DesignSpec) => {
    setSeed((s) => ({ key: s.key + 1, spec }));
    window.location.hash = href('/designer');
  };
  return (
    <>
      <header className="site-header">
        <a className="site-title" href={href('/')}>
          <Logo />
          EM Grid Designer
        </a>
        <nav aria-label="Main">
          <ul className="site-nav">
            {ROUTES.filter((r) => r.path !== '/').map((r) => (
              <li key={r.path}>
                <a href={href(r.path)} aria-current={route === r.path ? 'page' : undefined}>
                  {r.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
      </header>
      <main className="page-wide">
        {route === '/' && <HomePage />}
        {/* Kept mounted so the design survives a visit to another page. */}
        <div hidden={route !== '/designer'}>
          <Designer key={seed.key} initial={seed.spec} initialError={seed.error} />
        </div>
        {route === '/help' && <HelpPage />}
        {route === '/experiences' && <ExperiencesPage onOpen={openInDesigner} />}
        {route === '/protocol' && <ProtocolPage />}
        {route === '/about' && <AboutPage />}
      </main>
      <SiteFooter />
    </>
  );
}
