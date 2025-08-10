import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import { ArrowLeft, Play, Clock, Eye, Music, Calendar } from "lucide-react";
import { useState } from "react";
import type { Video, Artist, User } from "@shared/schema";

export default function ArtistPage() {
  const { artistId } = useParams<{ artistId: string }>();
  const [showUploadModal, setShowUploadModal] = useState(false);

  const { data: artist, isLoading: artistLoading } = useQuery<Artist>({
    queryKey: ["/api/artists", artistId],
    enabled: !!artistId,
  });

  const { data: videos = [], isLoading: videosLoading } = useQuery<(Video & { artist: Artist; uploader: User })[]>({
    queryKey: ["/api/artists", artistId, "videos"],
    enabled: !!artistId,
  });

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatBPM = (bpm: string | number | null | undefined) => {
    if (!bpm) return 'N/A';
    if (typeof bpm === 'string') {
      return parseFloat(bpm).toFixed(0);
    }
    return bpm.toFixed(0);
  };

  if (artistLoading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Navigation onUploadClick={() => setShowUploadModal(true)} />
        <div className="flex items-center justify-center h-96">
          <div className="text-white">아티스트 정보를 불러오는 중...</div>
        </div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Navigation onUploadClick={() => setShowUploadModal(true)} />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-white mb-4">아티스트를 찾을 수 없습니다</h2>
            <p className="text-gray-400">요청하신 아티스트가 존재하지 않습니다.</p>
            <Link href="/">
              <Button className="mt-4">홈으로 돌아가기</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation onUploadClick={() => setShowUploadModal(true)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" className="text-gray-400 hover:text-white">
              <ArrowLeft className="h-4 w-4 mr-2" />
              홈으로 돌아가기
            </Button>
          </Link>
        </div>

        {/* Artist Header */}
        <div className="mb-12 text-center">
          <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-pink-500 rounded-full mx-auto mb-6 flex items-center justify-center">
            {artist.profileImageUrl ? (
              <img 
                src={artist.profileImageUrl} 
                alt={artist.name}
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <Music className="h-16 w-16 text-white" />
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {artist.name}
          </h1>
          {artist.genre && (
            <Badge variant="secondary" className="bg-primary-500/20 text-primary-400 mb-4">
              {artist.genre}
            </Badge>
          )}
          {artist.description && (
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              {artist.description}
            </p>
          )}
        </div>

        {/* Videos Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <Music className="h-6 w-6 text-primary-500 mr-2" />
              {artist.name}의 안무
            </h2>
            <div className="text-gray-400">
              총 {videos.length}개의 안무
            </div>
          </div>
          
          {videosLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="bg-gray-800 border-gray-700 animate-pulse">
                  <div className="aspect-video bg-gray-700 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-12">
              <Music className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-4">
                {artist.name}의 안무가 아직 업로드되지 않았습니다
              </p>
              <Button 
                onClick={() => setShowUploadModal(true)}
                className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600"
              >
                첫 번째 안무 업로드하기
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videos.map((video: Video & { artist: Artist; uploader: User }) => (
                <Card key={video.id} className="bg-gray-800 border-gray-700 hover:border-primary-500 transition-colors group cursor-pointer">
                  <Link href={`/practice/${video.id}`}>
                    <div className="aspect-video bg-gray-700 rounded-t-lg relative overflow-hidden">
                      {video.thumbnailUrl ? (
                        <img 
                          src={video.thumbnailUrl} 
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary-900/30 to-pink-900/30 flex items-center justify-center">
                          <Play className="h-12 w-12 text-white/70" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 flex gap-1">
                        {video.bpm && (
                          <Badge variant="secondary" className="bg-black/70 text-white text-xs">
                            {formatBPM(video.bpm)} BPM
                          </Badge>
                        )}
                      </div>
                      <div className="absolute bottom-2 right-2">
                        <Badge variant="secondary" className="bg-black/70 text-white text-xs">
                          {video.duration ? formatDuration(video.duration) : '00:00'}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-white mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors">
                        {video.title}
                      </h3>
                      <div className="flex items-center justify-between text-sm text-gray-400">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            <Eye className="h-3 w-3 mr-1" />
                            {video.practiceCount || 0}
                          </span>
                          <span className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {video.createdAt ? new Date(video.createdAt.toString()).toLocaleDateString('ko-KR') : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Artist Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary-400 mb-2">
                {videos.length}
              </div>
              <div className="text-gray-400">업로드된 안무</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary-400 mb-2">
                {videos.reduce((total, video) => total + (video.practiceCount || 0), 0)}
              </div>
              <div className="text-gray-400">총 연습 횟수</div>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-bold text-primary-400 mb-2">
                {artist.createdAt ? new Date(artist.createdAt.toString()).getFullYear() : 'N/A'}
              </div>
              <div className="text-gray-400">등록 연도</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}