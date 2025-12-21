# Installation Guide for Android

## Quick Start

### Step 1: Deploy Your App

Choose one of these options:

**Option A: Deploy to Vercel (Recommended - Free)**
```bash
npm install -g vercel
vercel
```

**Option B: Deploy to Netlify**
- Connect your GitHub repository to Netlify
- Or use Netlify CLI: `npm install -g netlify-cli && netlify deploy`

**Option C: Local Development (for testing)**
```bash
npm run build
npm start
# Access via your computer's IP address: http://YOUR_IP:3000
```

### Step 2: Install on Android


1. **Open Chrome** on your Android device
2. **Navigate** to your deployed app URL (or local IP if testing)
3. **Wait for the install prompt** - Chrome will show "Install App" button
4. **Or manually install:**
   - Tap the menu (three dots) → "Add to Home Screen" or "Install App"
   - Confirm the installation

### Step 3: Use Your App

- The app will appear on your home screen like a native app
- All your tasks are stored locally on your device
- Works offline after first visit
- Data persists even if you uninstall/reinstall (if you don't clear browser data)

## Troubleshooting

**Install button not showing?**
- Make sure you're using Chrome browser
- The app must be served over HTTPS (or localhost)
- Clear browser cache and reload

**Service Worker not registering?**
- Check browser console for errors
- Ensure you're on HTTPS (required for production)
- Try clearing site data and reloading

**Icons not showing?**
- Run `npm run generate-icons` to regenerate icons
- Clear browser cache

**Storage not working?**
- The app automatically falls back to localStorage if IndexedDB fails
- Check browser storage settings - ensure cookies/storage is enabled

## Requirements

- Android device with Chrome browser
- HTTPS connection (for production) or localhost (for development)
- Internet connection for initial app load (afterward works offline)

