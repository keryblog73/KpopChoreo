import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/navigation";
import UploadModal from "@/components/upload-modal";
import { Play, Clock, Eye, Music, Search, Filter } from "lucide-react";
import { useState } from "react";
import type { Video, Artist, User } from "@shared/schema";

export default function Home() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArtist, setSelectedArtist] = useState<string>("");

  const { data: videos = [], isLoading: videosLoading } = useQuery<(Video & { artist: Artist; uploader: User })[]>({
    queryKey: ["/api/videos"],
  });

  const { data: artists = [] } = useQuery<Artist[]>({
    queryKey: ["/api/artists"],
  });

  const filteredVideos = videos.filter((video: Video & { artist: Artist; uploader: User }) => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         video.artist.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesArtist = !selectedArtist || selectedArtist === "all" || video.artistId.toString() === selectedArtist;
    return matchesSearch && matchesArtist;
  });

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatBPM = (bpm: string | number) => {
    if (typeof bpm === 'string') {
      return parseFloat(bpm).toFixed(0);
    }
    return bpm.toFixed(0);
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Navigation onUploadClick={() => setShowUploadModal(true)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            케이팝 안무 연습을 
            <span className="block bg-gradient-to-r from-primary-400 to-pink-400 bg-clip-text text-transparent">
              시작해보세요
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            AI 기반 BPM 분석으로 구간별 연습이 가능한 K-pop 안무 플랫폼
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-8 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="안무 제목이나 아티스트를 검색하세요..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-800 border-gray-700 text-white placeholder-gray-400"
            />
          </div>
          <div className="flex gap-2">
            <Select value={selectedArtist} onValueChange={setSelectedArtist}>
              <SelectTrigger className="w-48 bg-gray-800 border-gray-700 text-white">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="아티스트 선택" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">모든 아티스트</SelectItem>
                {artists?.map((artist: Artist) => (
                  <SelectItem key={artist.id} value={artist.id.toString()}>
                    {artist.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Featured Videos */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
            <Music className="h-6 w-6 text-primary-500 mr-2" />
            추천 안무
          </h2>
          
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
          ) : filteredVideos.length === 0 ? (
            <div className="text-center py-12">
              <Music className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">
                {searchQuery || selectedArtist ? "검색 결과가 없습니다" : "업로드된 동영상이 없습니다"}
              </p>
              {!searchQuery && !selectedArtist && (
                <Button 
                  onClick={() => setShowUploadModal(true)}
                  className="mt-4 bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600"
                >
                  첫 번째 안무 업로드하기
                </Button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredVideos.map((video: Video & { artist: Artist; uploader: User }) => (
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
                          <Badge variant="secondary" className="bg-black/50 text-white">
                            {formatBPM(video.bpm)} BPM
                          </Badge>
                        )}
                      </div>
                      <div className="absolute bottom-2 right-2">
                        <Badge variant="secondary" className="bg-black/50 text-white">
                          <Clock className="h-3 w-3 mr-1" />
                          {video.duration ? formatDuration(video.duration) : "0:00"}
                        </Badge>
                      </div>
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-all">
                        <Play className="h-16 w-16 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </Link>
                  
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-white mb-1 group-hover:text-primary-400 transition-colors line-clamp-2">
                      {video.title}
                    </h3>
                    <p className="text-sm text-primary-400 mb-2">
                      {video.artist.name}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span className="flex items-center">
                        <Eye className="h-3 w-3 mr-1" />
                        {video.practiceCount || 0}회 연습
                      </span>
                      <span>
                        {video.uploader.firstName} {video.uploader.lastName}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Popular Artists */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">인기 아티스트</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {artists?.slice(0, 6).map((artist: Artist) => (
              <Card 
                key={artist.id} 
                className="bg-gray-800 border-gray-700 hover:border-primary-500 transition-colors cursor-pointer"
                onClick={() => setSelectedArtist(artist.id.toString())}
              >
                <CardContent className="p-4 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-pink-500 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <Music className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="font-medium text-white text-sm">
                    {artist.name}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {artist.genre}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <UploadModal 
        isOpen={showUploadModal} 
        onClose={() => setShowUploadModal(false)} 
      />
    </div>
  );
}
