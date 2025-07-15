import { QueryProvider } from "./providers/QueryProvider";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import WebSocketProvider from "./providers/WebSocketProvider";
import NotificationProvider from "./providers/NotificationProvider";
import GroupsProvider from "./providers/GroupsProvider";
import { useAuth } from "./contexts/AuthContext";
import { StarsProvider } from "./providers/StarsProvider";
import HomePage from "./pages/Home";
import AuthPage from "./pages/Auth";
import GroupPage from "./pages/Group";
import FlyingTransition from "@/components/auth/flyingTransition";
import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import ErrorPage from "./pages/Error";

const AppRoutes = ({
  triggerAnimation,
  startNavigation,
}: {
  triggerAnimation: () => void;
  startNavigation: boolean;
}) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="bg-black"></div>;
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
        path="/channel/:id"
        element={
          isAuthenticated ? <GroupPage /> : <Navigate to="/auth" replace />
        }
      />
      <Route
        path="/auth"
        element={
          isAuthenticated ? (
            startNavigation ? (
              <Navigate to="/" replace />
            ) : (
              <Navigate to="/" replace />
            )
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
        element={<ErrorPage status={404} message="Page Not Found" />}
      />
      <Route path="/500" element={<ErrorPage status={500} message="Internal Server Error" />} />
    </Routes>
  );
};

function App() {
  const [showTransition, setShowTransition] = useState(false);
  const [startNavigation, setStartNavigation] = useState(false);

  const triggerAnimation = () => {
    setShowTransition(true);

    setTimeout(() => {
      setStartNavigation(true);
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
            <GroupsProvider>
              <WebSocketProvider>
                <NotificationProvider>
                  <Toaster richColors />
                  {showTransition && <FlyingTransition />}
                  <AppRoutes
                    triggerAnimation={triggerAnimation}
                    startNavigation={startNavigation}
                  />
                </NotificationProvider>
              </WebSocketProvider>
            </GroupsProvider>
          </AuthProvider>
        </StarsProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}

export default App;
