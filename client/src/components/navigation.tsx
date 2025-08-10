import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Home, Upload, Users, Settings, LogOut } from "lucide-react";

interface NavigationProps {
  onUploadClick?: () => void;
}

export default function Navigation({ onUploadClick }: NavigationProps) {
  const [location] = useLocation();
  const { user } = useAuth() as { user: User | undefined };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <nav className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-pink-500 bg-clip-text text-transparent cursor-pointer">
                K-Dance Studio
              </h1>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <Link href="/" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location === "/" 
                    ? "text-white bg-gray-700" 
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}>
                  <Home className="inline h-4 w-4 mr-1" />
                  홈
                </Link>
                {user?.isAdmin && (
                  <Link href="/admin" className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location === "/admin" 
                      ? "text-white bg-gray-700" 
                      : "text-gray-300 hover:bg-gray-700 hover:text-white"
                  }`}>
                    <Settings className="inline h-4 w-4 mr-1" />
                    관리자
                  </Link>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button 
              onClick={onUploadClick}
              className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600 text-white"
            >
              <Upload className="h-4 w-4 mr-2" />
              동영상 업로드
            </Button>
            
            <div className="flex items-center space-x-2">
              <div className="hidden md:block text-sm text-gray-300">
                {user?.firstName} {user?.lastName}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-gray-300 hover:text-white hover:bg-gray-700"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
