<<<<<<< HEAD
import { FC } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { useAuth } from "./contexts/AuthContext";
import HomePage from "./pages/Home";
import AuthPage from "./pages/Auth";
import { Toaster } from "@/components/ui/sonner";

const AppRoutes: FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#1D1D1D]">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Home page - always accessible */}
      <Route path="/" element={<HomePage />} />

      {/* Auth page - accessible when not authenticated */}
      <Route
        path="/auth"
        element={isAuthenticated ? <Navigate to="/" replace /> : <AuthPage />}
      />

      {/* Protected routes - only when authenticated */}
      {isAuthenticated && (
        <>
          <Route path="/profile" element={<div>Profile Page</div>} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </>
      )}

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster richColors />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
=======
import { FC } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { useAuth } from "./contexts/AuthContext";
import HomePage from "./pages/Home";
import AuthPage from "./pages/Auth";

const AppRoutes: FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#1D1D1D]">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Home page - always accessible */}
      <Route path="/" element={<HomePage />} />

      {/* Auth page - accessible when not authenticated */}
      <Route
        path="/auth"
        element={isAuthenticated ? <Navigate to="/" replace /> : <AuthPage />}
      />

      {/* Protected routes - only when authenticated */}
      {isAuthenticated && (
        <>
          <Route path="/profile" element={<div>Profile Page</div>} />
          <Route path="/dashboard" element={<div>Dashboard</div>} />
        </>
      )}

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
>>>>>>> moatazusama9/soc-13-implement-post-creation-and-viewing-api
