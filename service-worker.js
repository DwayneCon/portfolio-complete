/**
 * Service Worker for Accessibility Innovation Portfolio
 * Provides offline functionality and caches critical accessibility resources
 */

const CACHE_NAME = 'accessibility-portfolio-v1.0';
const OFFLINE_URL = '/index.html';

// Resources to cache immediately
const CORE_CACHE_RESOURCES = [
    '/',
    '/index.html',
    '/css/main.css',
    '/css/crisis-mode.css',
    '/js/accessibility-lab.js',
    '/js/stress-monitor.js',
    '/js/voice-control.js',
    '/js/preference-manager.js',
    '/js/silent-profiler.js'
];

// Resources to cache on demand
const RUNTIME_CACHE_RESOURCES = [
    '/css/themes/',
    'https://fonts.googleapis.com/css2?family=OpenDyslexic:wght@400;700&display=swap'
];

self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Caching core resources...');
                return cache.addAll(CORE_CACHE_RESOURCES);
            })
            .then(() => {
                // Force activation
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Failed to cache core resources:', error);
            })
    );
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    
    event.waitUntil(
        Promise.all([
            // Clean up old caches
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // Take control immediately
            self.clients.claim()
        ])
    );
});

self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }

    // Skip cross-origin requests that aren't for fonts
    if (!event.request.url.startsWith(self.location.origin) && 
        !event.request.url.includes('fonts.googleapis.com')) {
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                // Return cached version if available
                if (cachedResponse) {
                    return cachedResponse;
                }

                // For navigation requests, try network first, then fallback
                if (event.request.mode === 'navigate') {
                    return fetch(event.request)
                        .then((response) => {
                            // Cache successful navigation responses
                            if (response.status === 200) {
                                const responseClone = response.clone();
                                caches.open(CACHE_NAME)
                                    .then((cache) => {
                                        cache.put(event.request, responseClone);
                                    });
                            }
                            return response;
                        })
                        .catch(() => {
                            // Return offline page for failed navigation
                            return caches.match(OFFLINE_URL);
                        });
                }

                // For other requests, try network with timeout
                return fetchWithTimeout(event.request, 3000)
                    .then((response) => {
                        // Cache successful responses
                        if (response.status === 200) {
                            const responseClone = response.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseClone);
                                });
                        }
                        return response;
                    })
                    .catch((error) => {
                        console.log('Network request failed:', event.request.url, error);
                        
                        // Return a fallback for critical resources
                        if (event.request.url.includes('.css')) {
                            return new Response('/* Offline - CSS unavailable */', {
                                headers: { 'Content-Type': 'text/css' }
                            });
                        }
                        
                        if (event.request.url.includes('.js')) {
                            return new Response('console.log("Offline - JS unavailable");', {
                                headers: { 'Content-Type': 'application/javascript' }
                            });
                        }

                        // For other resources, throw to trigger browser's default behavior
                        throw error;
                    });
            })
    );
});

// Helper function to fetch with timeout
function fetchWithTimeout(request, timeout = 5000) {
    return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
            reject(new Error('Request timeout'));
        }, timeout);

        fetch(request)
            .then((response) => {
                clearTimeout(timeoutId);
                resolve(response);
            })
            .catch((error) => {
                clearTimeout(timeoutId);
                reject(error);
            });
    });
}

// Handle background sync for accessibility preferences
self.addEventListener('sync', (event) => {
    if (event.tag === 'accessibility-preferences-sync') {
        event.waitUntil(syncAccessibilityPreferences());
    }
});

async function syncAccessibilityPreferences() {
    try {
        // Get stored preferences that need syncing
        const cache = await caches.open(CACHE_NAME);
        const stored = await cache.match('/accessibility-preferences-pending');
        
        if (stored) {
            const preferences = await stored.json();
            
            // In a real app, you might sync these to a server
            console.log('Syncing accessibility preferences:', preferences);
            
            // Remove pending sync data
            await cache.delete('/accessibility-preferences-pending');
        }
    } catch (error) {
        console.error('Failed to sync accessibility preferences:', error);
    }
}

// Handle push notifications for accessibility updates
self.addEventListener('push', (event) => {
    if (!event.data) return;

    try {
        const data = event.data.json();
        
        if (data.type === 'accessibility-update') {
            event.waitUntil(
                self.registration.showNotification('Accessibility Update', {
                    body: data.message || 'New accessibility features are available',
                    icon: '/icon-192.png',
                    badge: '/badge-72.png',
                    tag: 'accessibility-update',
                    requireInteraction: true,
                    actions: [
                        {
                            action: 'view',
                            title: 'View Updates'
                        },
                        {
                            action: 'dismiss',
                            title: 'Dismiss'
                        }
                    ]
                })
            );
        }
    } catch (error) {
        console.error('Failed to handle push notification:', error);
    }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Provide accessibility status to clients
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'GET_ACCESSIBILITY_STATUS') {
        event.ports[0].postMessage({
            type: 'ACCESSIBILITY_STATUS',
            isOffline: !navigator.onLine,
            cacheStatus: 'ready',
            features: {
                offline: true,
                backgroundSync: 'serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype,
                notifications: 'Notification' in window,
                voiceControl: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
                speechSynthesis: 'speechSynthesis' in window
            }
        });
    }
});

// Emergency mode cache management
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'EMERGENCY_MODE_ACTIVE') {
        // Priority cache critical accessibility resources
        event.waitUntil(
            caches.open(CACHE_NAME)
                .then((cache) => {
                    return cache.addAll([
                        '/css/crisis-mode.css',
                        '/js/accessibility-lab.js'
                    ]);
                })
        );
    }
});

// Performance monitoring for accessibility
let performanceMetrics = {
    cacheHits: 0,
    cacheMisses: 0,
    networkRequests: 0,
    failedRequests: 0
};

// Update metrics on each request
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    
    // Only track same-origin requests
    if (url.origin === location.origin) {
        event.waitUntil(
            caches.match(event.request)
                .then((response) => {
                    if (response) {
                        performanceMetrics.cacheHits++;
                    } else {
                        performanceMetrics.cacheMisses++;
                        performanceMetrics.networkRequests++;
                    }
                })
                .catch(() => {
                    performanceMetrics.failedRequests++;
                })
        );
    }
});

// Report performance metrics when requested
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'GET_PERFORMANCE_METRICS') {
        const cacheEfficiency = performanceMetrics.cacheHits / 
            (performanceMetrics.cacheHits + performanceMetrics.cacheMisses) * 100;
        
        event.ports[0].postMessage({
            type: 'PERFORMANCE_METRICS',
            metrics: {
                ...performanceMetrics,
                cacheEfficiency: isNaN(cacheEfficiency) ? 0 : Math.round(cacheEfficiency)
            }
        });
    }
});

console.log('Accessibility Innovation Portfolio Service Worker loaded');