import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Skeleton } from '../ui/Loader.jsx';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';
import ChatWidget from '../chat/ChatWidget.jsx';

const PageFallback = () => (
  <div aria-label="Loading page" className="mx-auto max-w-7xl space-y-6 py-10">
    <Skeleton className="h-4 w-32" />
    <Skeleton className="h-12 w-2/3 max-w-xl" />
    <Skeleton className="h-24 w-full max-w-2xl" />
    <div className="grid gap-4 sm:grid-cols-2">
      <Skeleton className="h-36" />
      <Skeleton className="h-36" />
    </div>
  </div>
);

const MainLayout = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Suspense fallback={<PageFallback />}>
        <Outlet />
      </Suspense>
    </main>
    <Footer />
    <ChatWidget />
  </div>
);

export default MainLayout;
