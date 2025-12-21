# Productivity App

A Progressive Web App (PWA) for managing your calendar and to-do lists with offline support and Android installation capability.

## Features

- ✅ Calendar view with monthly navigation
- ✅ Drag-and-drop to-do items to calendar dates
- ✅ Date magnification with task management
- ✅ Check off completed tasks
- ✅ Offline support via Service Worker
- ✅ Persistent storage using IndexedDB
- ✅ Installable on Android devices

## Installation on Android

### Method 1: Install from Browser

1. **Build the app:**
   ```bash
   npm run build
   npm start
   ```

2. **Access from your Android device:**
   - Make sure your phone is on the same network as your development server
   - Or deploy to a hosting service (Vercel, Netlify, etc.)
   - Open Chrome browser on your Android device
   - Navigate to the app URL

3. **Install prompt:**
   - Chrome will show an "Install App" button at the bottom of the screen
   - Or you can tap the menu (three dots) and select "Add to Home Screen" or "Install App"

### Method 2: Manual Installation

1. Open the app in Chrome on your Android device
2. Tap the menu icon (three dots) in the top right
3. Select "Add to Home Screen" or "Install App"
4. Confirm the installation

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Generate app icons (if needed)
npm run generate-icons

# Build for production
npm run build

# Start production server
npm start
```

## Storage

The app uses IndexedDB for persistent storage, which provides:
- Large storage capacity (much more than localStorage)
- Better performance for larger datasets
- Structured data storage
- Automatic fallback to localStorage if IndexedDB is unavailable

All your tasks and calendar items are automatically saved and persist across browser sessions and app installations.

## Building for Production

1. Generate icons:
   ```bash
   npm run generate-icons
   ```

2. Build the app:
   ```bash
   npm run build
   ```

3. Deploy to your hosting service:
   - **Vercel:** `vercel deploy`
   - **Netlify:** Connect your repository or use `netlify deploy`
   - **Any static hosting:** The `out` folder contains the static export

## PWA Features

- **Offline Support:** The app works offline using Service Worker caching
- **Installable:** Can be installed on Android devices like a native app
- **Fast Loading:** Service Worker caches assets for faster loading
- **Responsive:** Works on mobile, tablet, and desktop devices

## Browser Support

- Chrome/Edge (Android): Full PWA support ✅
- Firefox (Android): Partial support
- Safari (iOS): Limited PWA support (consider iOS-specific optimizations)

## Notes

- The app requires HTTPS (or localhost) for Service Worker to work
- For production deployment, ensure your hosting supports HTTPS
- Custom icons can be created and replaced in the `public` folder

