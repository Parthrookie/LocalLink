import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/index.css";
import App from "./App.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "react-hot-toast";
import { LightboxProvider } from "./components/lightbox/LightboxProvider";
import Lightbox from "./components/lightbox/Lightbox";
import { NotificationProvider } from "./Context/NotificationContext";
import { AuthProvider } from "./Context/AuthContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
       <AuthProvider>
       <NotificationProvider>
       <LightboxProvider>
      <App />
      <Lightbox />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: "20px",
          },
        }}
      />
      </LightboxProvider>
      </NotificationProvider>
      </AuthProvider>
    </GoogleOAuthProvider>
  </StrictMode>,
);
