
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

import { GoogleOAuthProvider } from '@react-oauth/google';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// NOTE: Replace this with your actual Google Client ID from https://console.cloud.google.com/
// For local development, you need to add http://localhost:3000 to "Authorized JavaScript origins"
// For local development, you need to add http://localhost:3000 to "Authorized JavaScript origins"
// For local development, you need to add http://localhost:3000 to "Authorized JavaScript origins"
export const GOOGLE_CLIENT_ID = "552651335160-9lnvd45lf19a3tus9mlcompof79tf9n3.apps.googleusercontent.com";

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
);
