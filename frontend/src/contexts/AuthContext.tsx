import { createContext, useState, useContext } from "react";
import { getCurrentUser, logoutCall } from "../utils/AuthAPIHandler";

interface AuthContextType {
  user:
    | { id: number; username: string; accountType: string }
    | null
    | undefined;
  getUser: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthContextType["user"]>(undefined);

  const getUser = async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData.user);
    } catch (error) {
      console.error("Error fetching current user:", error);
      setUser(null);
    }
  };

  const logout = async () => {
    setUser(null);
    try {
      await logoutCall();
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const contextValue = {
    user,
    getUser,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
