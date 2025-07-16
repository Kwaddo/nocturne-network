import { useEffect, useRef, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import GroupsProvider from "@/providers/GroupsProvider";
import WebSocketProvider from "@/providers/WebSocketProvider";
import NotificationProvider from "@/providers/NotificationProvider";
import { Toaster } from "@/components/ui/sonner";
import AuthPage from "@/pages/Auth";
import AppRoutes from "@/components/AppRoutes";
import FlyingTransition from "@/components/auth/flyingTransition";

const FLYING_ANIMATION_DURATION = 1500;

const AuthGate = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [showFlying, setShowFlying] = useState(false);
  const prevAuth = useRef(isAuthenticated);

  useEffect(() => {
    if (!prevAuth.current && isAuthenticated) {
      setShowFlying(true);
      setTimeout(() => setShowFlying(false), FLYING_ANIMATION_DURATION);
    }
    prevAuth.current = isAuthenticated;
  }, [isAuthenticated]);

  if (isLoading) {
    return <div className="bg-black"></div>;
  }

  if (!isAuthenticated) {
    return (
      <>
        <Routes>
          <Route path="*" element={<AuthPage />} />
        </Routes>
      </>
    );
  }

  return (
    <>
      {showFlying && <FlyingTransition />}
      {!showFlying && (
        <GroupsProvider>
          <WebSocketProvider>
            <NotificationProvider>
              <Toaster richColors />
              <AppRoutes />
            </NotificationProvider>
          </WebSocketProvider>
        </GroupsProvider>
      )}
    </>
  );
};

export default AuthGate;
