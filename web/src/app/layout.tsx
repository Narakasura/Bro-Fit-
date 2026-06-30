import "./globals.css";
import "./dashboard.css";
import { AppProvider } from "./context/AppContext";
import SWRegister from "./components/SWRegister";

export const metadata = {
  title: "BroFit - Premium Fitness RPG",
  description: "Track and compare steps, water intake, calories, and active minutes live with your brother. Keep each other accountable and compete daily.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
        
        {/* iOS Native Standalone UI Support */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="BroFit" />
        <link rel="apple-touch-icon" href="/file.svg" />
        <meta name="theme-color" content="#14b8a6" />
      </head>
      <body>
        <AppProvider>
          <SWRegister />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
