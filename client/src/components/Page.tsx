import { useEffect, type ReactNode } from 'react';
import Footer from './Footer';
import TopBar from './TopBar';

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | CropCart`;
  }, [title]);
}

/** The frame around every page but the landing page. */
export default function Page({ title, children }: { title: string; children: ReactNode }) {
  useTitle(title);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <main id="main" className="wrap flex-1 pt-8 sm:pt-10">{children}</main>
      <Footer />
    </div>
  );
}
