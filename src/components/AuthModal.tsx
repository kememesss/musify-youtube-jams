
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "../contexts/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const { login, register, continueAsVisitor } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(loginEmail, loginPassword);
    onClose();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    register(registerUsername, registerEmail, registerPassword);
    onClose();
  };

  const handleContinueAsVisitor = () => {
    continueAsVisitor();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-musify-darker text-white border-musify-light">
        <DialogHeader>
          <DialogTitle>Welcome to Musify</DialogTitle>
          <DialogDescription className="text-gray-400">
            Sign in to your account or create a new one to enjoy all features.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  className="bg-musify-light/30 border-musify-light/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="bg-musify-light/30 border-musify-light/30"
                />
              </div>
              <Button type="submit" className="w-full bg-musify-purple hover:bg-musify-purple-dark">
                Login
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="cooluser123"
                  value={registerUsername}
                  onChange={(e) => setRegisterUsername(e.target.value)}
                  required
                  className="bg-musify-light/30 border-musify-light/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  placeholder="name@example.com"
                  value={registerEmail}
                  onChange={(e) => setRegisterEmail(e.target.value)}
                  required
                  className="bg-musify-light/30 border-musify-light/30"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  placeholder="••••••••"
                  value={registerPassword}
                  onChange={(e) => setRegisterPassword(e.target.value)}
                  required
                  className="bg-musify-light/30 border-musify-light/30"
                />
              </div>
              <Button type="submit" className="w-full bg-musify-purple hover:bg-musify-purple-dark">
                Register
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="relative mt-4 pt-4 border-t border-musify-light/30">
          <p className="text-xs text-center text-gray-400 mb-4">
            Just want to browse? Continue as a visitor.
          </p>
          <Button
            variant="outline"
            onClick={handleContinueAsVisitor}
            className="w-full border-musify-light/30 hover:bg-musify-light/20"
          >
            Continue as Visitor
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
