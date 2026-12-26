import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useLenis } from '../../hooks/useLenis';
import { useApp } from '../../contexts/AppContext';
import { Header } from './Header';
import { Footer } from './Footer';
import { CustomCursor } from '../animations/CustomCursor';
import { CinematicIntro } from '../animations/CinematicIntro';
import { ToastContainer } from '../common/ToastContainer';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { pathname } = useLocation();
  const { introReplayKey } = useApp();

  const isMapPage = pathname === '/map';
  const isAuthPage = pathname === '/login' || pathname === '/register';

  useLenis(!isMapPage);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F8FAFC] text-[#101D32] transition-colors duration-300 dark:bg-[#0B1220] dark:text-[#F1F5F9]">
      <CinematicIntro replayKey={introReplayKey} />
      <CustomCursor />
      {!isAuthPage && <Header />}
      <main className="flex-1">{children}</main>
      {!isMapPage && !isAuthPage && <Footer />}
      <ToastContainer />
    </div>
  );
}
