self.addEventListener('install', (event) => {
    self.skipWaiting();
    console.log('Notifly SW: Installed');
});

self.addEventListener('activate', (event) => {
    event.waitUntil(clients.claim());
    console.log('Notifly SW: Activated');
});

self.addEventListener('push', function (event) {
    console.log('Notifly: Push received');
    if (event.data) {
        try {
            const data = event.data.json();
            const options = {
                body: data.message,
                icon: data.icon || '/icon.png',
                badge: '/icon.png',
                data: {
                    url: data.link || '/'
                },
                vibrate: [100, 50, 100],
                actions: [
                    { action: 'open', title: 'View Now' }
                ]
            };

            event.waitUntil(
                self.registration.showNotification(data.title, options)
            );
        } catch (e) {
            console.error('Notifly: Error parsing push data', e);
        }
    }
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    const urlToOpen = event.notification.data.url;

    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (windowClients) {
            for (let i = 0; i < windowClients.length; i++) {
                const client = windowClients[i];
                if (client.url === urlToOpen && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(urlToOpen);
            }
        })
    );
});
