import { Navigate } from "react-router-dom";

// Root page redirects to dashboard (ProtectedRoute will bounce to /login if needed).
const Index = () => <Navigate to="/dashboard" replace />;

export default Index;
