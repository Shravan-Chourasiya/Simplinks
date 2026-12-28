# SimpLinks Logo Assets

This directory contains the logo and branding assets for SimpLinks.

## Files

- **logo.svg** - Chain link icon only (for use in navigation and as app icon)
- **logo-text.svg** - Full logo with "SimpLinks" text (for social sharing and marketing)
- **favicon.svg** - Optimized favicon version of the logo
- **site.webmanifest** - PWA manifest file with app metadata

## Usage

The logo color is `#2D5F5D` (teal/dark cyan), which matches the brand identity.

### In React/Next.js Components:
```tsx
import Image from 'next/image';

<Image src="/logo.svg" alt="SimpLinks" width={32} height={32} />
```

### Favicon
The favicon is automatically loaded via the metadata configuration in `app/layout.tsx`.

### Social Sharing
Open Graph and Twitter cards use `logo-text.svg` for a complete branded image.
