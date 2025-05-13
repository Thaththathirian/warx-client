
import { ReactNode, useEffect, useState } from 'react';
import { AppSidebar } from './AppSidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/hooks/use-sidebar';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isOpen } = useSidebar();
  const [isBlurred, setIsBlurred] = useState(false);
  
  // Function to handle screenshot and screen recording prevention
  useEffect(() => {
    const preventCapture = () => {
      setIsBlurred(true);
      setTimeout(() => setIsBlurred(false), 5000); // Remove blur after 5 seconds
    };

    // Prevent PrintScreen key
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen key
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        preventCapture();
        return;
      }
      
      // Mac screenshot shortcuts
      if ((e.metaKey || e.ctrlKey) && (e.shiftKey) && (e.key === '3' || e.key === '4' || e.key === '5')) {
        e.preventDefault();
        preventCapture();
        return;
      }
      
      // Windows screenshot shortcuts (Windows + Shift + S)
      if (e.key === 's' && e.shiftKey && e.metaKey) {
        e.preventDefault();
        preventCapture();
        return;
      }
    };

    // Disable right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      preventCapture();
    };

    // Override getDisplayMedia for screen recording prevention
    const originalGetDisplayMedia = navigator.mediaDevices?.getDisplayMedia;
    if (originalGetDisplayMedia) {
      navigator.mediaDevices.getDisplayMedia = async function() {
        preventCapture();
        return new Promise((_, reject) => {
          reject(new Error('Screen recording is not allowed'));
        });
      };
    }

    // Listen for copy events (often triggered during screenshot attempts)
    const handleCopy = () => {
      preventCapture();
    };

    // Register event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    
    // Monitor visibility changes which might indicate screenshot attempts
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        setTimeout(() => {
          if (document.visibilityState === 'visible') {
            preventCapture();
          }
        }, 300);
      }
    });

    return () => {
      // Clean up event listeners
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      
      // Restore original getDisplayMedia
      if (originalGetDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia = originalGetDisplayMedia;
      }
    };
  }, []);

  return (
    <>
      <div className="flex h-screen w-full overflow-hidden">
        <AppSidebar />
        <div className={cn(
          "flex flex-col flex-1 overflow-hidden transition-all duration-300 ease-in-out bg-background",
          isOpen ? "md:ml-64" : "md:ml-16"
        )}>
          <Header />
          <main className="flex-1 overflow-auto p-4 pt-0 md:p-6 md:pt-0 lg:p-8 lg:pt-0">
            <div className="max-w-7xl mx-auto animate-fade-in">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Full-screen blur overlay when screenshot/recording is attempted */}
      {isBlurred && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[9999] flex items-center justify-center">
          <div className="text-center p-6 bg-black/40 rounded-lg backdrop-blur-md">
            <h2 className="text-2xl font-bold text-white mb-2">
              Content Restricted
            </h2>
            <p className="text-white/90">
              Screenshots and screen recordings are not permitted.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
