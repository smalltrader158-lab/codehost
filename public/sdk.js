(function () {
    console.log('Notifly: SDK initialized');

    // Get configuration from window.NotiflyConfig (fallback to window.PushNitroConfig for backward compatibility)
    const config = window.NotiflyConfig || window.PushNitroConfig || {};
    const API_BASE_URL = config.apiUrl || 'http://localhost:3000';
    const NOTIFLY_API = `${API_BASE_URL.replace(/\/$/, '')}/api/subscribe`;

    const VAPID_PUBLIC_KEY = 'BL26Bi5P3GtH3wN0LHxATC-4c5sxxFGG6Amb9vb7M7TcAPQUsyrAAH_ujNcdEpeUNfe0M9Nw5sLV_u70PQqV6UM';

    function urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    async function registerServiceWorker() {
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            try {
                const swUrl = `${API_BASE_URL.replace(/\/$/, '')}/sw.js`;
                console.log('Notifly: Registering Service Worker at:', swUrl);

                // First register
                await navigator.serviceWorker.register(swUrl);
                console.log('Notifly: Service Worker registration initiated');

                // Then wait for it to be ready/active
                const registration = await navigator.serviceWorker.ready;
                console.log('Notifly: Service Worker is now ACTIVE and READY');
                return registration;
            } catch (err) {
                console.error('Notifly: Service Worker registration failed', err);
            }
        } else {
            console.warn('Notifly: Push notifications not supported in this browser');
        }
        return null;
    }

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;

    async function subscribeUser() {
        if (isIOS && !isStandalone) {
            alert('To enable notifications on iOS, please add this website to your Home Screen first (Tap Share > Add to Home Screen).');
            return;
        }

        console.log('Notifly: Attempting to subscribe user...');
        let registration = await registerServiceWorker();
        if (!registration) {
            console.error('Notifly: No registration available');
            return;
        }

        // Extra safety: wait for active worker
        if (!registration.active) {
            console.log('Notifly: Worker not active yet, waiting...');
            registration = await navigator.serviceWorker.ready;
        }

        try {
            console.log('Notifly: Requesting browser push subscription...');
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
            });

            console.log('Notifly: User subscription success:', JSON.stringify(subscription));

            console.log('Notifly: Sending subscription to', NOTIFLY_API);
            const res = await fetch(NOTIFLY_API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    subscription,
                    userAgent: navigator.userAgent,
                    location: Intl.DateTimeFormat().resolvedOptions().timeZone
                }),
            });

            console.log('Notifly: API Status code:', res.status);
            const result = await res.json();
            if (result.success) {
                console.log('Notifly: Subscription saved to backend!', result);
            } else {
                console.error('Notifly: Server error returned', result);
            }
        } catch (err) {
            console.error('Notifly: NETWORK ERROR or Browser Blocked:', err);
        }
    }

    // Modal Popup updated for iOS
    function showSubscriptionPopup() {
        console.log('Notifly: Checking if popup should show...');
        console.log('Notifly: Current permission status:', Notification.permission);
        if (Notification.permission === 'granted') {
            console.log('Notifly: Permission already granted. Syncing...');
            subscribeUser();
            return;
        }
        if (Notification.permission === 'denied') {
            console.log('Notifly: Permission already denied - Popup will NOT show.');
            return;
        }

        const overlay = document.createElement('div');
        overlay.id = 'pn-overlay';
        overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); z-index: 999999; backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center;';

        const modal = document.createElement('div');
        modal.style.cssText = 'background: white; width: 90%; max-width: 400px; padding: 32px; border-radius: 28px; text-align: center; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #111;';

        const content = (isIOS && !isStandalone)
            ? `
                <div style="font-size: 50px; margin-bottom: 20px;">📲</div>
                <h2 style="font-size: 22px; font-weight: 800; margin-bottom: 12px;">Install App for Notifications</h2>
                <p style="color: #666; line-height: 1.5; margin-bottom: 24px; font-size: 15px;">To receive real-time alerts on your iPhone, tap <b>Share</b> then <b>'Add to Home Screen'</b>.</p>
                <button onclick="document.getElementById('pn-overlay').remove()" style="background: #a855f7; color: white; border: none; padding: 14px; width: 100%; border-radius: 14px; font-weight: 700; cursor: pointer;">Got it</button>
            `
            : `
                <div style="background: #a855f7; width: 70px; height: 70px; border-radius: 20px; color: white; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; font-size: 32px;">🔔</div>
                <h2 style="font-size: 22px; font-weight: 800; margin-bottom: 12px;">Stay Updated!</h2>
                <p style="color: #666; line-height: 1.5; margin-bottom: 24px; font-size: 15px;">Get instant notifications about new content and exclusive updates with Notifly.</p>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                    <button id="pn-subscribe-btn" style="background: #a855f7; color: white; border: none; padding: 14px; border-radius: 14px; font-weight: 700; cursor: pointer; transition: transform 0.2s active:scale-95">Enable Notifications</button>
                    <button id="pn-skip-btn" style="background: transparent; color: #999; border: none; padding: 8px; cursor: pointer; font-size: 14px;">Maybe later</button>
                </div>
            `;

        modal.innerHTML = content;
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        if (!isIOS || isStandalone) {
            document.getElementById('pn-subscribe-btn').onclick = () => {
                subscribeUser().then(() => overlay.remove());
            };
            document.getElementById('pn-skip-btn').onclick = () => overlay.remove();
        }
    }

    // Start checking status immediately
    setTimeout(() => {
        if (Notification.permission === 'granted') {
            console.log('Notifly: Permission already GRANTED. Syncing subscription...');
            subscribeUser();
        } else if (Notification.permission === 'default') {
            showSubscriptionPopup();
        } else {
            console.log('Notifly: Permission is DENIED.');
        }
    }, 0);

    // Expose subscribe function for manual button usage
    window.Notifly = {
        subscribe: subscribeUser,
        showPopup: showSubscriptionPopup
    };
    // keep window.PushNitro for backward compatibility
    window.PushNitro = window.Notifly;
})();
