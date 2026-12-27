import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { MobileBottomBar } from './components/layout/MobileBottomBar';
import { Footer } from './components/layout/Footer';
import { LoadingScreen } from './components/layout/LoadingScreen';
import { AssistantDrawer } from './components/layout/AssistantDrawer';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ShowroomPage } from './pages/ShowroomPage';
import { CarDetailsPage } from './pages/CarDetailsPage';
import { ComparePage } from './pages/ComparePage';
import { ConfiguratorPage } from './pages/ConfiguratorPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { ElectricPage } from './pages/ElectricPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { GaragePage } from './pages/GaragePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <LoadingScreen />
        <div className="flex min-h-[100dvh] flex-col bg-[#050608] text-[#f0f3f7]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/showroom" element={<ShowroomPage />} />
              <Route path="/cars/:id" element={<CarDetailsPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/configurator" element={<ConfiguratorPage />} />
              <Route path="/simulator" element={<SimulatorPage />} />
              <Route path="/electric" element={<ElectricPage />} />
              <Route path="/favorites" element={<FavoritesPage />} />
              <Route path="/garage" element={<GaragePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
          <MobileBottomBar />
          <AssistantDrawer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
