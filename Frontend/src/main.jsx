import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router";
import { Toaster } from "react-hot-toast";

import App from "./App";
import "./index.css";
import "./styles-workspace.css";

import { AuthProvider } from "./context/AuthContext";

ReactDOM.createRoot(document.getElementById("root")).render(
    <BrowserRouter>
        <AuthProvider>
            <Toaster 
                position="top-right" 
                toastOptions={{
                    style: {
                        background: "rgba(15, 23, 42, 0.85)",
                        color: "#f8fafc",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                        backdropFilter: "blur(16px)",
                        boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.5)",
                        fontSize: "13px",
                        borderRadius: "12px",
                        padding: "12px 16px",
                    },
                    success: {
                        iconTheme: {
                            primary: "#10b981",
                            secondary: "#0f172a",
                        },
                    },
                    error: {
                        iconTheme: {
                            primary: "#f43f5e",
                            secondary: "#0f172a",
                        },
                    },
                }}
            />
            <App />
        </AuthProvider>
    </BrowserRouter>
);