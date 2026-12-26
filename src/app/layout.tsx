import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { LocationProvider } from '@/context/LocationContext';
import { AuthProvider } from '@/context/AuthContext';
import { RouteAuthGuard } from '@/components/auth/RouteAuthGuard';
import { MarketplaceProvider } from '@/context/MarketplaceContext';
import { RoleSwitcherBar } from '@/components/layout/RoleSwitcherBar';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { BottomNav } from '@/components/layout/BottomNav';
import { ToastContainer } from '@/components/common/ToastContainer';
import { LoyaltyRewardCelebrationModal } from '@/components/rewards/LoyaltyRewardCelebrationModal';
import { GlobalHoverTooltip } from '@/components/common/GlobalHoverTooltip';

export const metadata: Metadata = {
  title: 'A to Z Services | ఆంధ్రప్రదేశ్ స్థానిక సేవా వేదిక | Local Services & Marketplace',
  description: 'Find trusted electricians, plumbers, tractor rentals, local shops, and properties in your local area.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-primary/20 selection:text-primary">
        <LanguageProvider>
          <LocationProvider>
            <AuthProvider>
              <RouteAuthGuard />
              <MarketplaceProvider>
                <RoleSwitcherBar />
                <Navbar />
                <main className="flex-1 px-2 sm:px-0 pb-24 sm:pb-28">
                  {children}
                </main>
                <Footer />
                <BottomNav />
                <ToastContainer />
                <LoyaltyRewardCelebrationModal />
                <GlobalHoverTooltip />
              </MarketplaceProvider>
            </AuthProvider>
          </LocationProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
