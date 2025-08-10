import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import Navigation from "@/components/navigation";
import VideoPlayer from "@/components/video-player";
import PracticeSidebar from "@/components/practice-sidebar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { Video, Artist, User, PracticeSection } from "@shared/schema";

export default function Practice() {
  const params = useParams();
  const videoId = parseInt(params.id || "0");
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: video, isLoading: videoLoading, error } = useQuery({
    queryKey: ["/api/videos", videoId],
    enabled: !!videoId && isAuthenticated,
  });

  const practiceSessionMutation = useMutation({
    mutationFn: async (data: { videoId: number; sectionId?: number; duration: number; playbackSpeed: number }) => {
      await apiRequest("POST", "/api/practice-sessions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos", videoId] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "오류",
        description: "연습 세션 저장에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const handlePracticeSession = (sectionId?: number, duration: number = 0, playbackSpeed: number = 1.0) => {
    if (!video || !video.id) return;
    
    practiceSessionMutation.mutate({
      videoId: video.id,
      sectionId,
      duration,
      playbackSpeed,
    });
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (videoLoading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-white">동영상을 불러오는 중...</div>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Navigation />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4">동영상을 찾을 수 없습니다</h2>
            <p className="text-gray-400">요청하신 동영상이 존재하지 않거나 삭제되었습니다.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation />
      
      <div className="flex flex-col lg:flex-row min-h-screen">
        <VideoPlayer 
          video={video as Video & { artist: Artist; uploader: User; sections: PracticeSection[] }}
          onPracticeSession={handlePracticeSession}
        />
        <PracticeSidebar 
          video={video as Video & { artist: Artist; uploader: User; sections: PracticeSection[] }}
          onSectionSelect={(section) => {
            // This will be handled by the VideoPlayer component
            console.log('Section selected:', section);
          }}
          onPracticeSession={handlePracticeSession}
        />
      </div>
    </div>
  );
}
