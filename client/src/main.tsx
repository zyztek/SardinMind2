import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Register service worker for PWA functionality
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });
      
      console.log('SARDIN-AI Service Worker registered:', registration.scope);
      
      // Handle service worker updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content is available, prompt user to refresh
              console.log('New version available - refresh to update');
              
              // You can show a toast or modal here to inform the user
              if (window.confirm('A new version of SARDIN-AI is available. Refresh now?')) {
                window.location.reload();
              }
            }
          });
        }
      });

      // Listen for controlling service worker changes
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('Service Worker controller changed - reloading page');
        window.location.reload();
      });

      // Register for background sync when online (if supported)
      if ('sync' in registration) {
        try {
          await (registration as any).sync.register('vessel-data-sync');
          await (registration as any).sync.register('weather-data-sync');
          console.log('Background sync registered');
        } catch (error) {
          console.log('Background sync registration failed:', error);
        }
      }

    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  });

  // Handle online/offline status
  window.addEventListener('online', () => {
    console.log('Connection restored - triggering sync');
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'CONNECTION_RESTORED'
      });
    }
  });

  window.addEventListener('offline', () => {
    console.log('Connection lost - entering offline mode');
  });
}

createRoot(document.getElementById("root")!).render(<App />);
