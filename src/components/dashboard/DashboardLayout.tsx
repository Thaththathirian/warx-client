
import { ReactNode, useState, useEffect } from 'react';
import { AppSidebar } from './AppSidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';
import { useSidebar } from '@/hooks/use-sidebar';
import { toast } from "@/hooks/use-toast";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { isOpen } = useSidebar();
  const [isBlurred, setIsBlurred] = useState(false);
  
  useEffect(() => {
    // Function to implement screenshot and screen recording prevention
    const implementScreenshotPrevention = () => {
      // Track attempts to detect multiple methods of capturing
      let captureAttempted = false;
      
      // Detect visibility change (may indicate screenshot in some browsers)
      // document.addEventListener('visibilitychange', () => {
      //   if (!captureAttempted && document.visibilityState === 'hidden') {
      //     captureAttempted = true;
      //     handleCaptureAttempt();
      //   }
      // });
      
      // Keyboard shortcut detection for screenshots
      document.addEventListener('keydown', (e) => {
        // Allow F12 for developer tools
        if (e.key === 'F12') {
          return true;
        }
        
        // Prevent PrintScreen
        if (e.key === 'PrintScreen') {
          e.preventDefault();
          handleCaptureAttempt();
          return false;
        }
        
        // Detect common screenshot combinations on Mac
        if ((e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4' || e.key === '5'))) {
          e.preventDefault();
          handleCaptureAttempt();
          return false;
        }
        
        // Windows + Shift + S (Windows 10 Snipping Tool)
        if ((e.shiftKey && e.key === 'S' && e.metaKey) || (e.shiftKey && e.key === 'S' && e.ctrlKey)) {
          e.preventDefault();
          handleCaptureAttempt();
          return false;
        }
        
        // Alt+PrintScreen (window screenshot)
        if (e.altKey && e.key === 'PrintScreen') {
          e.preventDefault();
          handleCaptureAttempt();
          return false;
        }
      });
      
      // Disable context menu (right-click)
      document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
      });
      
      // Prevent selection for screenshot purposes
      document.addEventListener('selectstart', (e) => {
        // Only allow selection in input elements
        if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
          e.preventDefault();
          return false;
        }
      });
      
      // Override getDisplayMedia to prevent screen recording
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        // @ts-ignore: Override browser method
        navigator.mediaDevices.getDisplayMedia = function() {
          handleCaptureAttempt();
          throw new Error("Screen recording is disabled for security reasons.");
        };
      }
    };

    // Handle capture attempts - show notification and blur
    const handleCaptureAttempt = () => {
      toast({
        title: "Action Restricted",
        description: "Screenshots and screen recording are not allowed for security reasons.",
        variant: "destructive",
      });
      
      // Apply blur for 3 seconds
      setIsBlurred(true);
      setTimeout(() => {
        setIsBlurred(false);
      }, 3000);
    };
    
    // Check periodically for other capture methods
    const captureCheck = setInterval(() => {
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(e => {});
        handleCaptureAttempt();
      }
    }, 1000);

    implementScreenshotPrevention();
    
    return () => {
      clearInterval(captureCheck);
    };
  }, []);
  
  return (
    <div className="flex h-screen w-full overflow-hidden">
      <AppSidebar />
      <div className={cn(
        "flex flex-col flex-1 overflow-hidden transition-all duration-300 ease-in-out bg-background",
        isOpen ? "md:ml-64" : "md:ml-16"
      )}>
        <Header />
        <main className={cn(
          "flex-1 overflow-auto p-4 pt-0 md:p-6 md:pt-0 lg:p-8 lg:pt-0",
          isBlurred ? "blur-xl" : ""
        )}>
          <div className="max-w-7xl mx-auto animate-fade-in">
            {isBlurred && (
              <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
                <div className="bg-background p-6 rounded-lg shadow-lg text-center">
                  <h2 className="text-2xl font-bold mb-2">Content Restricted</h2>
                  <p className="text-lg">Screenshots and screen recording are not permitted.</p>
                </div>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
