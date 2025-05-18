
import React, { createContext, useContext, useState, useEffect } from "react";
import { AuthState, User } from "../types/music";
import { toast } from "@/components/ui/sonner";

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => void;
  register: (username: string, email: string, password: string) => void;
  logout: () => void;
  continueAsVisitor: () => void;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isVisitor: false,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>(initialState);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const savedAuthState = localStorage.getItem("musify_auth");
    if (savedAuthState) {
      try {
        const parsed = JSON.parse(savedAuthState);
        setAuthState(parsed);
      } catch (error) {
        console.error("Failed to parse auth state:", error);
        localStorage.removeItem("musify_auth");
      }
    }
  }, []);

  // Save auth state to localStorage when it changes
  useEffect(() => {
    if (authState !== initialState) {
      localStorage.setItem("musify_auth", JSON.stringify(authState));
    }
  }, [authState]);

  const login = (email: string, password: string) => {
    // In a real app, this would validate against a backend
    // For now, we'll simulate a successful login for any input
    const mockUser: User = {
      id: "user-" + Date.now(),
      username: email.split('@')[0],
      email,
    };
    
    setAuthState({
      user: mockUser,
      isAuthenticated: true,
      isVisitor: false,
    });
    
    toast.success("Login successful!");
  };

  const register = (username: string, email: string, password: string) => {
    // In a real app, this would create a user in the backend
    // For now, we'll simulate a successful registration
    const mockUser: User = {
      id: "user-" + Date.now(),
      username,
      email,
    };
    
    setAuthState({
      user: mockUser,
      isAuthenticated: true,
      isVisitor: false,
    });
    
    toast.success("Registration successful!");
  };

  const logout = () => {
    setAuthState(initialState);
    toast.info("You've been logged out");
  };

  const continueAsVisitor = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
      isVisitor: true,
    });
    toast.info("Browsing as visitor");
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        register,
        logout,
        continueAsVisitor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
