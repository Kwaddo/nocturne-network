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
import { StarsProvider } from "./providers/StarsProvider";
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
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading while checking authentication
  if (isLoading) {
    return <div>Loading...</div>; // You can replace this with a proper loading component
  }

  return (
    <Routes location={location}>
      <Route
        path="/"
        element={
          isAuthenticated ? <HomePage /> : <Navigate to="/auth" replace />
        }
      />
      <Route
        path="/auth"
        element={
          isAuthenticated && startNavigation ? (
            <Navigate to="/" replace />
          ) : (
            <AuthPage triggerAnimation={triggerAnimation} />
          )
        }
      />
      {isAuthenticated && (
        <>
          <Route path="/profile" element={<div>Profile Page</div>} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </>
      )}
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? "/" : "/auth"} replace />}
      />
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
    }, 1500);

    setTimeout(() => {
      setShowTransition(false);
      setStartNavigation(false);
    }, 1500);
  };

  return (
    <BrowserRouter>
      <QueryProvider>
        <StarsProvider>
          <AuthProvider>
            <Toaster richColors />
            {showTransition && <FlyingTransition />}
            <AppRoutes
              triggerAnimation={triggerAnimation}
              startNavigation={startNavigation}
            />
          </AuthProvider>
        </StarsProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}

export default App;
