/**
 * SARDIN-AI Maritime Intelligence Service Worker
 * Provides offline functionality, caching strategies, and background sync for maritime operations
 */

const CACHE_NAME = 'sardin-ai-v1.2.0';
const STATIC_CACHE = 'sardin-static-v1.2.0';
const DYNAMIC_CACHE = 'sardin-dynamic-v1.2.0';
const API_CACHE = 'sardin-api-v1.2.0';

// Critical resources that must be cached for offline functionality
const STATIC_ASSETS = [
  '/',
  '/manifest.json'
];

// App shell resources - will be dynamically determined
let APP_SHELL_URLS = [];

// API endpoints that should be cached for offline access
const CACHEABLE_APIS = [
  '/api/vessels',
  '/api/vessel-positions',
  '/api/weather',
  '/api/ai/insights',
  '/api/routes',
  '/api/fishing-activities'
];

// Network-first endpoints (always try network, fallback to cache)
const NETWORK_FIRST_APIS = [
  '/api/auth',
  '/api/data-sources/validate',
  '/api/ai/generate-insight'
];

// Cache-first endpoints (for static data that doesn't change often)
const CACHE_FIRST_APIS = [
  '/api/weather',
  '/api/routes'
];

/**
 * Warm up critical app shell resources by trying to determine asset URLs
 */
async function warmUpAppShell() {
  try {
    // Try to fetch the main HTML and extract asset URLs
    const response = await fetch('/');
    if (response.ok) {
      const html = await response.text();
      
      // Extract JS and CSS asset URLs from HTML
      const jsMatches = html.match(/<script[^>]+src="([^"]+)"/g) || [];
      const cssMatches = html.match(/<link[^>]+href="([^"]+\.css)"/g) || [];
      
      const jsUrls = jsMatches.map(match => {
        const src = match.match(/src="([^"]+)"/);
        return src ? src[1] : null;
      }).filter(Boolean);
      
      const cssUrls = cssMatches.map(match => {
        const href = match.match(/href="([^"]+)"/);
        return href ? href[1] : null;
      }).filter(Boolean);
      
      APP_SHELL_URLS = [...jsUrls, ...cssUrls];
      console.log('Detected app shell URLs:', APP_SHELL_URLS);
      
      return APP_SHELL_URLS;
    }
  } catch (error) {
    console.log('Could not warm up app shell:', error);
    // Fallback to common Vite patterns
    APP_SHELL_URLS = [
      '/src/main.tsx',
      '/src/index.css'
    ];
  }
  
  return APP_SHELL_URLS;
}

/**
 * Pre-cache app shell with resilient error handling
 */
async function precacheAppShell(cache) {
  const allAssets = [...STATIC_ASSETS];
  
  // Add dynamically discovered assets
  if (APP_SHELL_URLS.length > 0) {
    allAssets.push(...APP_SHELL_URLS);
  }
  
  const cachePromises = allAssets.map(async (url) => {
    try {
      const response = await fetch(url);
      if (response.ok) {
        await cache.put(url, response);
        console.log('Successfully cached:', url);
        return true;
      } else {
        console.warn('Failed to fetch for caching:', url, response.status);
        return false;
      }
    } catch (error) {
      console.warn('Error caching asset:', url, error);
      return false;
    }
  });
  
  const results = await Promise.allSettled(cachePromises);
  const successCount = results.filter(r => r.status === 'fulfilled' && r.value).length;
  
  console.log(`App shell caching: ${successCount}/${allAssets.length} assets cached successfully`);
  return successCount > 0; // Return true if at least some assets were cached
}

self.addEventListener('install', (event) => {
  console.log('SARDIN-AI Service Worker installing...');
  
  event.waitUntil(
    (async () => {
      try {
        // First warm up to discover app shell URLs
        await warmUpAppShell();
        
        // Then cache everything including app shell
        const cache = await caches.open(STATIC_CACHE);
        const success = await precacheAppShell(cache);
        
        if (success) {
          console.log('App shell cached successfully');
        } else {
          console.warn('App shell caching had issues but continuing...');
        }
        
        // Skip waiting to activate immediately
        return self.skipWaiting();
      } catch (error) {
        console.error('Service worker installation failed:', error);
        // Don't fail installation completely - skip waiting anyway
        return self.skipWaiting();
      }
    })()
  );
});

self.addEventListener('activate', (event) => {
  console.log('SARDIN-AI Service Worker activating...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames
            .filter(cacheName => {
              // Keep current version caches
              return !cacheName.includes('v1.2.0');
            })
            .map(cacheName => {
              console.log('Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            })
        );
      })
      .then(() => {
        console.log('Service Worker activated, taking control...');
        return self.clients.claim();
      })
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests and chrome-extension requests
  if (request.method !== 'GET' || url.protocol === 'chrome-extension:') {
    return;
  }

  // Handle API requests
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleApiRequest(request));
    return;
  }

  // Handle static assets and pages
  event.respondWith(handleStaticRequest(request));
});

/**
 * Handle API requests with appropriate caching strategies
 */
async function handleApiRequest(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  try {
    // Network-first strategy for dynamic data
    if (NETWORK_FIRST_APIS.some(api => pathname.startsWith(api))) {
      return await networkFirstStrategy(request, API_CACHE);
    }

    // Cache-first strategy for relatively static data
    if (CACHE_FIRST_APIS.some(api => pathname.startsWith(api))) {
      return await cacheFirstStrategy(request, API_CACHE);
    }

    // Default to network-first with cache fallback for other APIs
    if (CACHEABLE_APIS.some(api => pathname.startsWith(api))) {
      return await networkFirstStrategy(request, API_CACHE);
    }

    // For non-cacheable APIs, just try network
    return await fetch(request);

  } catch (error) {
    console.error('API request failed:', error);
    
    // Try to return cached version as last resort
    const cache = await caches.open(API_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      console.log('Returning cached API response for offline access');
      return cachedResponse;
    }

    // Return offline fallback for critical APIs
    return createOfflineFallback(pathname);
  }
}

/**
 * Handle static asset requests
 */
async function handleStaticRequest(request) {
  try {
    // Try cache first for static assets
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }

    // If not in cache, fetch and cache
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      // Cache successful responses
      const responseClone = networkResponse.clone();
      const dynamicCache = await caches.open(DYNAMIC_CACHE);
      await dynamicCache.put(request, responseClone);
    }

    return networkResponse;

  } catch (error) {
    console.error('Static request failed:', error);
    
    // Try dynamic cache as fallback
    const dynamicCache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await dynamicCache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }

    // Return offline page for navigation requests
    if (request.destination === 'document') {
      const cache = await caches.open(STATIC_CACHE);
      return cache.match('/') || createOfflineHtml();
    }

    throw error;
  }
}

/**
 * Network-first caching strategy
 */
async function networkFirstStrategy(request, cacheName) {
  try {
    const networkResponse = await fetch(request);
    
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      await cache.put(request, networkResponse.clone());
    }
    
    return networkResponse;
    
  } catch (error) {
    console.log('Network failed, trying cache for:', request.url);
    const cache = await caches.open(cacheName);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    throw error;
  }
}

/**
 * Cache-first caching strategy
 */
async function cacheFirstStrategy(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cachedResponse = await cache.match(request);
  
  if (cachedResponse) {
    // Return cached version immediately
    // Optionally update cache in background
    fetch(request).then(networkResponse => {
      if (networkResponse.ok) {
        cache.put(request, networkResponse);
      }
    }).catch(() => {
      // Ignore network errors in background update
    });
    
    return cachedResponse;
  }
  
  // If not in cache, fetch and cache
  const networkResponse = await fetch(request);
  
  if (networkResponse.ok) {
    await cache.put(request, networkResponse.clone());
  }
  
  return networkResponse;
}

/**
 * Create offline fallback responses for critical APIs
 */
function createOfflineFallback(pathname) {
  const offlineData = {
    success: false,
    error: 'Offline mode - cached data may be available',
    offline: true,
    timestamp: new Date().toISOString()
  };

  // Provide specific offline responses for different APIs
  if (pathname.includes('/vessels')) {
    offlineData.message = 'Vessel data unavailable offline. Check cache for previously loaded vessels.';
  } else if (pathname.includes('/weather')) {
    offlineData.message = 'Weather data unavailable offline. Last cached weather conditions may be shown.';
  } else if (pathname.includes('/ai/')) {
    offlineData.message = 'AI services unavailable offline. Using cached insights.';
  }

  return new Response(JSON.stringify(offlineData), {
    status: 503,
    statusText: 'Service Unavailable - Offline',
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache'
    }
  });
}

/**
 * Create offline HTML fallback
 */
function createOfflineHtml() {
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>SARDIN-AI - Offline</title>
      <style>
        body {
          font-family: 'Inter', sans-serif;
          background: #0f172a;
          color: #e2e8f0;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
        }
        .offline-container {
          text-align: center;
          max-width: 500px;
          padding: 2rem;
        }
        .icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          color: #1a365d;
        }
        h1 {
          color: #3b82f6;
          margin-bottom: 1rem;
        }
        p {
          line-height: 1.6;
          margin-bottom: 1.5rem;
          color: #94a3b8;
        }
        .retry-btn {
          background: #1a365d;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          cursor: pointer;
          font-size: 1rem;
        }
        .retry-btn:hover {
          background: #2563eb;
        }
      </style>
    </head>
    <body>
      <div class="offline-container">
        <div class="icon">⚓</div>
        <h1>SARDIN-AI Maritime Intelligence</h1>
        <p>
          You're currently offline. The maritime intelligence system is running in offline mode
          with cached data and essential navigation features.
        </p>
        <p>
          Critical maritime operations and safety features remain available using locally cached data.
        </p>
        <button class="retry-btn" onclick="window.location.reload()">
          Retry Connection
        </button>
      </div>
    </body>
    </html>
  `;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html',
      'Cache-Control': 'no-cache'
    }
  });
}

/**
 * IndexedDB helper functions for offline data storage
 */
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sardin-ai-offline', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create stores for different types of offline data
      if (!db.objectStoreNames.contains('pendingUpdates')) {
        const store = db.createObjectStore('pendingUpdates', { keyPath: 'id', autoIncrement: true });
        store.createIndex('type', 'type', { unique: false });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
      
      if (!db.objectStoreNames.contains('cachedData')) {
        const cacheStore = db.createObjectStore('cachedData', { keyPath: 'key' });
        cacheStore.createIndex('expires', 'expires', { unique: false });
      }
    };
  });
}

async function getPendingUpdates(type = null) {
  try {
    const db = await openDB();
    const transaction = db.transaction(['pendingUpdates'], 'readonly');
    const store = transaction.objectStore('pendingUpdates');
    
    return new Promise((resolve, reject) => {
      const request = type ? store.index('type').getAll(type) : store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Failed to get pending updates:', error);
    return [];
  }
}

async function addPendingUpdate(data) {
  try {
    const db = await openDB();
    const transaction = db.transaction(['pendingUpdates'], 'readwrite');
    const store = transaction.objectStore('pendingUpdates');
    
    const update = {
      ...data,
      timestamp: Date.now()
    };
    
    return new Promise((resolve, reject) => {
      const request = store.add(update);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Failed to add pending update:', error);
  }
}

async function clearPendingUpdates(ids) {
  try {
    const db = await openDB();
    const transaction = db.transaction(['pendingUpdates'], 'readwrite');
    const store = transaction.objectStore('pendingUpdates');
    
    const promises = ids.map(id => {
      return new Promise((resolve, reject) => {
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });
    });
    
    await Promise.all(promises);
  } catch (error) {
    console.error('Failed to clear pending updates:', error);
  }
}

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  const { type, data } = event.data || {};
  
  console.log('Service Worker received message:', type);
  
  if (type === 'CONNECTION_RESTORED') {
    // Trigger sync when connection is restored
    self.registration.sync.register('vessel-data-sync').catch(error => {
      console.error('Failed to register sync:', error);
    });
    self.registration.sync.register('weather-data-sync').catch(error => {
      console.error('Failed to register sync:', error);
    });
  } else if (type === 'QUEUE_UPDATE') {
    // Add data to offline queue
    addPendingUpdate(data).catch(error => {
      console.error('Failed to queue update:', error);
    });
  } else if (type === 'GET_OFFLINE_STATUS') {
    // Return offline queue status
    getPendingUpdates().then(updates => {
      event.ports[0].postMessage({
        type: 'OFFLINE_STATUS',
        data: {
          pendingUpdates: updates.length,
          isOnline: navigator.onLine
        }
      });
    });
  }
});

// Background sync for when connection is restored
self.addEventListener('sync', (event) => {
  console.log('Background sync triggered:', event.tag);
  
  if (event.tag === 'vessel-data-sync') {
    event.waitUntil(syncVesselData());
  } else if (event.tag === 'weather-data-sync') {
    event.waitUntil(syncWeatherData());
  }
});

/**
 * Sync vessel data when connection is restored
 */
async function syncVesselData() {
  try {
    console.log('Syncing vessel data...');
    
    // Get pending vessel position updates from IndexedDB
    const pendingUpdates = await getPendingUpdates('vessel-position');
    const successfulIds = [];
    
    for (const update of pendingUpdates) {
      try {
        const response = await fetch('/api/vessel-positions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(update.data)
        });
        
        if (response.ok) {
          successfulIds.push(update.id);
        }
      } catch (error) {
        console.error('Failed to sync vessel update:', error);
      }
    }
    
    // Clear successfully synced updates
    if (successfulIds.length > 0) {
      await clearPendingUpdates(successfulIds);
    }
    
    console.log(`Vessel data sync completed: ${successfulIds.length}/${pendingUpdates.length} updates synced`);
    
  } catch (error) {
    console.error('Vessel data sync failed:', error);
  }
}

/**
 * Sync weather data when connection is restored
 */
async function syncWeatherData() {
  try {
    console.log('Syncing weather data...');
    
    // Refresh weather data for all tracked locations
    const response = await fetch('/api/weather?refresh=true');
    
    if (response.ok) {
      console.log('Weather data sync completed');
    }
    
  } catch (error) {
    console.error('Weather data sync failed:', error);
  }
}

// Handle push notifications for maritime alerts
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    console.log('Push notification received:', data);

    const options = {
      body: data.body || 'Maritime alert notification',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
      tag: data.tag || 'maritime-alert',
      requireInteraction: data.urgent || false,
      actions: [
        {
          action: 'view',
          title: 'View Details',
          icon: '/icons/action-view.png'
        },
        {
          action: 'acknowledge',
          title: 'Acknowledge',
          icon: '/icons/action-ack.png'
        }
      ],
      data: {
        url: data.url || '/',
        alertId: data.alertId
      }
    };

    event.waitUntil(
      self.registration.showNotification(
        data.title || 'SARDIN-AI Maritime Alert',
        options
      )
    );
  } catch (error) {
    console.error('Error handling push notification:', error);
  }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const action = event.action;
  const data = event.notification.data;

  if (action === 'acknowledge' && data.alertId) {
    // Send acknowledgment to server
    event.waitUntil(
      fetch(`/api/alerts/${data.alertId}/acknowledge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      }).catch(error => {
        console.error('Failed to acknowledge alert:', error);
      })
    );
  } else {
    // Open the app
    event.waitUntil(
      self.clients.matchAll({ type: 'window' })
        .then(clients => {
          // Check if there's already a window open
          for (const client of clients) {
            if (client.url.includes(data.url) && 'focus' in client) {
              return client.focus();
            }
          }
          
          // Open new window if none exists
          if (self.clients.openWindow) {
            return self.clients.openWindow(data.url);
          }
        })
    );
  }
});

console.log('SARDIN-AI Service Worker loaded and ready for maritime operations');