import { QueryProvider } from "./providers/QueryProvider";
import { BrowserRouter } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { StarsProvider } from "./providers/StarsProvider";
import { ErrorProvider } from "./providers/ErrorProvider";
import AuthGate from "@/components/layout/authGate";
import { Toaster } from "./components/ui/sonner";

const App = () => {
  return (
    <BrowserRouter>
      <QueryProvider>
        <StarsProvider>
          <ErrorProvider>
            <AuthProvider>
              <Toaster richColors />
              <AuthGate />
            </AuthProvider>
          </ErrorProvider>
        </StarsProvider>
      </QueryProvider>
    </BrowserRouter>
  );
};

export default App;
