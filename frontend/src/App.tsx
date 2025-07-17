import { QueryProvider } from "./providers/QueryProvider";
import { BrowserRouter } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { StarsProvider } from "./providers/StarsProvider";
import AuthGate from "@/components/AuthGate";
import { Toaster } from "./components/ui/sonner";

const App = () => {
  return (
    <BrowserRouter>
      <QueryProvider>
        <StarsProvider>
          <AuthProvider>
            <Toaster richColors />
            <AuthGate />
          </AuthProvider>
        </StarsProvider>
      </QueryProvider>
    </BrowserRouter>
  );
};

export default App;
