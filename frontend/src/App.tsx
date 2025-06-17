import { QueryProvider } from "./providers/QueryProvider";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { useAuth } from "./contexts/AuthContext";
import HomePage from "./pages/Home";
import AuthPage from "./pages/Auth";
import FlyingTransition from "@/components/auth/flyingTransition";
import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";

const AppRoutes = ({
  triggerAnimation,
  startNavigation,
}: {
  triggerAnimation: () => void;
  startNavigation: boolean;
}) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  return (
    <Routes location={location}>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/auth"
        element={
          isAuthenticated ? (
            startNavigation ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage
                triggerAnimation={triggerAnimation}
                startNavigation={startNavigation}
              />
            )
          ) : (
            <AuthPage
              triggerAnimation={triggerAnimation}
              startNavigation={startNavigation}
            />
          )
        }
      />
      {isAuthenticated && (
        <>
          <Route path="/profile" element={<div>Profile Page</div>} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </>
      )}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  const [showTransition, setShowTransition] = useState(false);
  const [startNavigation, setStartNavigation] = useState(false);

  const triggerAnimation = () => {
    setShowTransition(true);

    // (matches duration in AuthPage)
    setTimeout(() => {
      setStartNavigation(true); // tells AuthPage it iz ok to navigate
    }, 5000); // adjust to match fade out duration

    setTimeout(() => {
      setShowTransition(false);
      setStartNavigation(false);
    }, 5000);
  };

  return (
    <BrowserRouter>
      <QueryProvider>
        <AuthProvider>
          <Toaster richColors />
          {showTransition && <FlyingTransition />}
          <AppRoutes
            triggerAnimation={triggerAnimation}
            startNavigation={startNavigation}
          />
        </AuthProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}

export default App;
