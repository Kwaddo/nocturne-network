import { QueryProvider } from "./providers/QueryProvider";
import { BrowserRouter } from "react-router-dom";
import AuthProvider from "./providers/AuthProvider";
import { StarsProvider } from "./providers/StarsProvider";
import AuthGate from "@/components/AuthGate";

const App = () => {
  return (
    <BrowserRouter>
      <QueryProvider>
        <StarsProvider>
          <AuthProvider>
            <AuthGate />
          </AuthProvider>
        </StarsProvider>
      </QueryProvider>
    </BrowserRouter>
  );
};

export default App;
