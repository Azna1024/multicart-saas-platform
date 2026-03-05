import { ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";

interface ProtectedRouteProps {
    children: ReactNode;
    role?: string;
}

const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
    const [isAuth, setIsAuth] = useState<boolean | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);
    const location = useLocation();

    useEffect(() => {
        const user = localStorage.getItem("user");
        if (user) {
            const parsedUser = JSON.parse(user);
            setIsAuth(true);
            setUserRole(parsedUser.role);
        } else {
            setIsAuth(false);
        }
    }, []);

    if (isAuth === null) return null; // Or a loading spinner

    if (!isAuth) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (role && userRole !== role) {
        // Redirect to their respective dashboard if they try to access wrong role dashboard
        if (userRole === "admin") return <Navigate to="/admin" replace />;
        if (userRole === "vendor") return <Navigate to="/vendor" replace />;
        return <Navigate to="/shop" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
