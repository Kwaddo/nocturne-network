import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { useAuth } from "./contexts/AuthContext";
import HomePage from "./pages/Home";
import AuthPage from "./pages/Auth";
import FlyingTransition from "@/components/auth/flyingTransition";
import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";

const AppRoutes = ({ triggerAnimation }: { triggerAnimation: () => void }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#1D1D1D]">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Routes location={location}>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/auth"
        element={
          isAuthenticated ? (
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
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  const [showTransition, setShowTransition] = useState(false);

  const triggerAnimation = () => {
    setShowTransition(true);
    setTimeout(() => {
      setShowTransition(false);
    }, 10000);
  };

  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster richColors />
        {showTransition && <FlyingTransition />}
        <AppRoutes triggerAnimation={triggerAnimation} />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
