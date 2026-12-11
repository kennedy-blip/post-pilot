# PostPilot

PostPilot is an offline-first email workspace starter built with Vue 3.5 and plain JavaScript. It is designed to keep mailbox data on the device and provide a resilient interface when connectivity is intermittent.

## Current foundation

- Vue 3.5 + Vite 5 interface with responsive inbox and reader views.
- IndexedDB local vault for messages and drafts.
- Local search index and heuristic message categorisation.
- Archive, star, snooze, unread and folder filtering actions.
- MBOX import and export for moving or backing up mailbox data.
- PWA manifest and service worker for reopening the application shell offline.
- Capacitor Android project generation and release APK workflow.
- Zero-TypeScript guard and Node test suite.

## Development

```sh
npm install
npm run dev
npm test
npm run build
```

## Android

The GitHub Actions workflow builds the web bundle, creates the Capacitor Android project, and assembles a release APK. Download the APK from the successful workflow's artifacts.

## Important boundaries

- The initial mailbox is clearly labelled sample content; it is not live email.
- MBOX import/export is available. Gmail/Outlook OAuth, IMAP/SMTP transport, provider sync, push notifications and real message sending are not implemented yet.
- Drafts are saved locally on this device. They are not delivered.
- The sync queue and CRDT helpers are foundations only; there is no production multi-device sync service configured.
- Classification is local heuristic logic, not a hosted AI service.
- The Android APK pipeline is a build target; native release signing and store distribution still require owner credentials and configuration.

Do not use this starter as a live mail client until a trusted provider integration and secure authentication flow have been implemented.
