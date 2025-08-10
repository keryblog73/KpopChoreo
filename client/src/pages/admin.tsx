import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";
import { Users, Video, BarChart3, Plus, Edit, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import type { Artist } from "@shared/schema";

interface Stats {
  totalVideos: number;
  totalUsers: number;
  totalPractice: number;
}

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showArtistForm, setShowArtistForm] = useState(false);
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);
  const [artistForm, setArtistForm] = useState({
    name: "",
    genre: "",
    description: "",
  });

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

  const { data: artists, isLoading: artistsLoading } = useQuery({
    queryKey: ["/api/artists"],
    enabled: isAuthenticated,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    enabled: isAuthenticated,
  });

  const createArtistMutation = useMutation({
    mutationFn: async (data: typeof artistForm) => {
      await apiRequest("POST", "/api/artists", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/artists"] });
      setShowArtistForm(false);
      setArtistForm({ name: "", genre: "", description: "" });
      toast({
        title: "성공",
        description: "아티스트가 생성되었습니다.",
      });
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
        description: "아티스트 생성에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const updateArtistMutation = useMutation({
    mutationFn: async (data: { id: number; updates: typeof artistForm }) => {
      await apiRequest("PUT", `/api/artists/${data.id}`, data.updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/artists"] });
      setEditingArtist(null);
      setArtistForm({ name: "", genre: "", description: "" });
      toast({
        title: "성공",
        description: "아티스트가 수정되었습니다.",
      });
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
        description: "아티스트 수정에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const deleteArtistMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/artists/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/artists"] });
      toast({
        title: "성공",
        description: "아티스트가 삭제되었습니다.",
      });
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
        description: "아티스트 삭제에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingArtist) {
      updateArtistMutation.mutate({ id: editingArtist.id, updates: artistForm });
    } else {
      createArtistMutation.mutate(artistForm);
    }
  };

  const handleEdit = (artist: Artist) => {
    setEditingArtist(artist);
    setArtistForm({
      name: artist.name,
      genre: artist.genre || "",
      description: artist.description || "",
    });
    setShowArtistForm(true);
  };

  const handleCancel = () => {
    setShowArtistForm(false);
    setEditingArtist(null);
    setArtistForm({ name: "", genre: "", description: "" });
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">관리자 페이지</h1>
          <p className="text-gray-400">플랫폼 관리 및 통계를 확인하세요</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">총 동영상</p>
                  <p className="text-3xl font-bold text-white">
                    {statsLoading ? "-" : (stats as Stats)?.totalVideos || 0}
                  </p>
                </div>
                <div className="bg-primary-500 rounded-full p-3">
                  <Video className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">총 사용자</p>
                  <p className="text-3xl font-bold text-white">
                    {statsLoading ? "-" : (stats as Stats)?.totalUsers || 0}
                  </p>
                </div>
                <div className="bg-pink-500 rounded-full p-3">
                  <Users className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">총 연습 횟수</p>
                  <p className="text-3xl font-bold text-white">
                    {statsLoading ? "-" : (stats as Stats)?.totalPractice || 0}
                  </p>
                </div>
                <div className="bg-green-500 rounded-full p-3">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Artist Management */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-white flex items-center">
                <Users className="h-6 w-6 text-primary-500 mr-2" />
                아티스트 관리
              </CardTitle>
              <Button 
                onClick={() => setShowArtistForm(true)}
                className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                아티스트 추가
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {/* Artist Form */}
            {showArtistForm && (
              <Card className="bg-gray-700 border-gray-600 mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white text-lg">
                      {editingArtist ? "아티스트 수정" : "새 아티스트 추가"}
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleCancel}
                      className="text-gray-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name" className="text-gray-300">아티스트명</Label>
                        <Input
                          id="name"
                          value={artistForm.name}
                          onChange={(e) => setArtistForm({ ...artistForm, name: e.target.value })}
                          placeholder="아티스트명을 입력하세요"
                          className="bg-gray-600 border-gray-500 text-white"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="genre" className="text-gray-300">장르</Label>
                        <Select 
                          value={artistForm.genre} 
                          onValueChange={(value) => setArtistForm({ ...artistForm, genre: value })}
                        >
                          <SelectTrigger className="bg-gray-600 border-gray-500 text-white">
                            <SelectValue placeholder="장르를 선택하세요" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="걸그룹">걸그룹</SelectItem>
                            <SelectItem value="보이그룹">보이그룹</SelectItem>
                            <SelectItem value="솔로">솔로</SelectItem>
                            <SelectItem value="혼성그룹">혼성그룹</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="description" className="text-gray-300">설명</Label>
                      <Textarea
                        id="description"
                        value={artistForm.description}
                        onChange={(e) => setArtistForm({ ...artistForm, description: e.target.value })}
                        placeholder="아티스트에 대한 설명을 입력하세요"
                        className="bg-gray-600 border-gray-500 text-white"
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="submit"
                        disabled={createArtistMutation.isPending || updateArtistMutation.isPending}
                        className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600"
                      >
                        {editingArtist ? "수정" : "추가"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                      >
                        취소
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Artists Grid */}
            {artistsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="bg-gray-700 border-gray-600 animate-pulse">
                    <CardContent className="p-4">
                      <div className="w-16 h-16 bg-gray-600 rounded-full mx-auto mb-3"></div>
                      <div className="h-4 bg-gray-600 rounded mb-2"></div>
                      <div className="h-3 bg-gray-600 rounded w-2/3 mx-auto"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {(artists || []).map((artist: Artist) => (
                  <Card key={artist.id} className="bg-gray-700 border-gray-600 hover:border-primary-500 transition-colors">
                    <CardContent className="p-4">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-pink-500 rounded-full mx-auto mb-3 flex items-center justify-center">
                          <Users className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="font-bold text-white">{artist.name}</h3>
                        {artist.genre && (
                          <Badge variant="secondary" className="mt-1">
                            {artist.genre}
                          </Badge>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(artist)}
                          className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-600"
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          수정
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteArtistMutation.mutate(artist.id)}
                          disabled={deleteArtistMutation.isPending}
                          className="flex-1 border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          삭제
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
