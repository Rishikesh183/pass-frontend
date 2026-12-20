import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Manager from "./components/Manager";
import SignInPage from "./routes/sign-in";
import SignUpPage from "./routes/sign-up";

function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <Routes>
        {/* The /* suffix lets Clerk's multi-step flows (e.g. /sign-in/factor-one) render */}
        <Route path="/sign-in/*" element={<SignInPage />} />
        <Route path="/sign-up/*" element={<SignUpPage />} />
        <Route path="/" element={<Manager />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 2500,
          style: {
            background: "var(--surface)",
            color: "var(--fg)",
            border: "1px solid var(--border)",
          },
        }}
      />
    </div>
  );
}

export default App;
