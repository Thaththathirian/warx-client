# Warx Antipiracy Dashboard

A comprehensive dashboard for monitoring and managing antipiracy activities.

## Features

- **Long-term Session Management**: Users stay logged in for up to 30 days with automatic session refresh
- **Activity Tracking**: Sessions are extended based on user activity
- **Automatic Token Refresh**: Tokens are refreshed every hour to maintain authentication
- **Robust Error Handling**: Graceful handling of network issues and authentication failures

## Setup

### Environment Configuration

Create a `.env` file in the project root with the following content:

```env
VITE_API_BASE_URL=https://api.warx.in/api
```

### Installation

```bash
npm install
npm run dev
```

## Session Management

The application now includes comprehensive session management:

- **30-day session timeout**: Users remain logged in for up to 30 days
- **Automatic refresh**: Tokens are refreshed every hour
- **Activity tracking**: Sessions are extended based on user activity (mouse, keyboard, scroll)
- **Persistent storage**: Session data is stored locally and persists across browser restarts

## Authentication Features

- **Consecutive failure protection**: Requires 3 consecutive 401 errors before logout
- **Reduced API calls**: Authentication checks are limited to prevent excessive requests
- **Graceful error handling**: Better handling of network issues and temporary failures
- **Automatic session recovery**: Attempts to refresh expired sessions automatically

## Development

```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run preview # Preview production build
```
