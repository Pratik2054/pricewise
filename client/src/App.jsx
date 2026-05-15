import { useLocation } from 'react-router-dom';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { HistoryProvider } from './context/HistoryContext';
import { ToastProvider } from './context/ToastContext';
import { RedirectProvider } from './context/RedirectContext';
import { WishlistProvider } from './context/WishlistContext';
import { AiProvider } from './context/AiContext';
import Navbar from './components/Navbar';
import AiAssistant from './components/AiAssistant';
import Home from './pages/Home';
import Results from './pages/Results';
import FlightResults from './pages/FlightResults';
import TrainResults from './pages/TrainResults';
import HistoryPage from './pages/HistoryPage';
import SavedPage from './pages/SavedPage';
import AuthCallback from './pages/AuthCallback';
import ProfilePage from './pages/ProfilePage';

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.15 } },
};

function PageWrapper({ children }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"             element={<PageWrapper><Home /></PageWrapper>}          />
        <Route path="/results"      element={<PageWrapper><Results /></PageWrapper>}       />
        <Route path="/flights"      element={<PageWrapper><FlightResults /></PageWrapper>} />
        <Route path="/trains"       element={<PageWrapper><TrainResults /></PageWrapper>}  />
        <Route path="/history"      element={<PageWrapper><HistoryPage /></PageWrapper>}   />
        <Route path="/saved"        element={<PageWrapper><SavedPage /></PageWrapper>}     />
        <Route path="/profile"      element={<PageWrapper><ProfilePage /></PageWrapper>}   />
        <Route path="/auth/callback" element={<AuthCallback />}                           />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HistoryProvider>
          <ToastProvider>
            <RedirectProvider>
              <WishlistProvider>
                <AiProvider>
                  <Navbar />
                  <AnimatedRoutes />
                  <AiAssistant />
                </AiProvider>
              </WishlistProvider>
            </RedirectProvider>
          </ToastProvider>
        </HistoryProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
