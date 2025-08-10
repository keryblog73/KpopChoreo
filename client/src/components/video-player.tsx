import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Pause, SkipBack, SkipForward, Volume2, Maximize, VideoIcon, Calendar, Eye } from "lucide-react";
import type { Video, Artist, User, PracticeSection } from "@shared/schema";

interface VideoPlayerProps {
  video: Video & { artist: Artist; uploader: User; sections: PracticeSection[] };
  onPracticeSession: (sectionId?: number, duration?: number, playbackSpeed?: number) => void;
}

export default function VideoPlayer({ video, onPracticeSession }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState("1");
  const [showWebcam, setShowWebcam] = useState(false);
  const [volume, setVolume] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const webcamRef = useRef<HTMLVideoElement>(null);
  const webcamStream = useRef<MediaStream | null>(null);

  // Get PeerTube embed URL
  const embedUrl = video.peertubeUrl.replace('/videos/watch/', '/videos/embed/');

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    const updateTime = () => setCurrentTime(videoElement.currentTime);
    const updateDuration = () => setDuration(videoElement.duration);

    videoElement.addEventListener('timeupdate', updateTime);
    videoElement.addEventListener('loadedmetadata', updateDuration);

    return () => {
      videoElement.removeEventListener('timeupdate', updateTime);
      videoElement.removeEventListener('loadedmetadata', updateDuration);
    };
  }, []);

  useEffect(() => {
    if (showWebcam) {
      startWebcam();
    } else {
      stopWebcam();
    }
  }, [showWebcam]);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (webcamRef.current) {
        webcamRef.current.srcObject = stream;
        webcamStream.current = stream;
      }
    } catch (error) {
      console.error('웹캠 접근 실패:', error);
      setShowWebcam(false);
    }
  };

  const stopWebcam = () => {
    if (webcamStream.current) {
      webcamStream.current.getTracks().forEach(track => track.stop());
      webcamStream.current = null;
    }
    if (webcamRef.current) {
      webcamRef.current.srcObject = null;
    }
  };

  const togglePlay = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (isPlaying) {
      videoElement.pause();
    } else {
      videoElement.play();
    }
    setIsPlaying(!isPlaying);
  };

  const skipBackward = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;
    videoElement.currentTime = Math.max(0, videoElement.currentTime - 10);
  };

  const skipForward = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;
    videoElement.currentTime = Math.min(duration, videoElement.currentTime + 10);
  };

  const handleSpeedChange = (speed: string) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = parseFloat(speed);
    }
  };

  const toggleWebcam = () => {
    setShowWebcam(!showWebcam);
  };

  const toggleFullscreen = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      videoElement.requestFullscreen();
    }
  };

  const handleProgress = (e: React.MouseEvent<HTMLDivElement>) => {
    const videoElement = videoRef.current;
    if (!videoElement || !duration) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    
    videoElement.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number) => {
    if (!seconds || !isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatBPM = (bpm: string | number) => {
    if (typeof bpm === 'string') {
      return parseFloat(bpm).toFixed(0);
    }
    return bpm.toFixed(0);
  };

  return (
    <div className="flex-1 bg-black relative">
      {/* Video Container */}
      <div className="aspect-video bg-black relative group">
        {/* Main Video - Using iframe for PeerTube */}
        <div className="w-full h-full relative">
          <iframe
            src={embedUrl}
            title={video.title}
            className="w-full h-full"
            allowFullScreen
            frameBorder="0"
            sandbox="allow-same-origin allow-scripts allow-popups"
          />
          
          {/* Fallback for browsers that don't support iframe */}
          <video
            ref={videoRef}
            className="w-full h-full hidden"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={() => onPracticeSession(undefined, 1, parseFloat(playbackSpeed))}
          >
            <source src={video.peertubeUrl} type="video/mp4" />
            동영상을 재생할 수 없습니다.
          </video>
        </div>

        {/* Webcam Split View */}
        {showWebcam && (
          <div className="absolute top-4 right-4 w-1/4 aspect-video bg-gray-800 rounded-lg border-2 border-primary-500">
            <video
              ref={webcamRef}
              className="w-full h-full rounded-lg object-cover"
              autoPlay
              muted
              playsInline
            />
            <div className="absolute top-2 left-2">
              <Badge variant="secondary" className="bg-red-500 text-white text-xs">
                LIVE
              </Badge>
            </div>
          </div>
        )}

        {/* Custom Controls Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {/* Progress Bar */}
          <div 
            className="w-full bg-gray-600 rounded-full h-1 mb-4 cursor-pointer relative"
            onClick={handleProgress}
          >
            <div 
              className="bg-gradient-to-r from-primary-500 to-pink-500 h-1 rounded-full transition-all"
              style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
            />
            
            {/* Section markers */}
            {video.sections.map((section: PracticeSection, index: number) => {
              const startPercent = duration ? (parseFloat(section.startTime.toString()) / duration) * 100 : 0;
              return (
                <div
                  key={section.id}
                  className="absolute top-0 h-1 w-0.5 bg-yellow-400"
                  style={{ left: `${startPercent}%` }}
                  title={section.name}
                />
              );
            })}
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={togglePlay}
                className="text-white hover:text-primary-400"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={skipBackward}
                className="text-white hover:text-primary-400"
              >
                <SkipBack className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={skipForward}
                className="text-white hover:text-primary-400"
              >
                <SkipForward className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-300">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-300">속도:</span>
                <Select value={playbackSpeed} onValueChange={handleSpeedChange}>
                  <SelectTrigger className="w-20 h-8 bg-gray-700 text-white text-sm border-gray-600">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0.25">0.25x</SelectItem>
                    <SelectItem value="0.5">0.5x</SelectItem>
                    <SelectItem value="0.75">0.75x</SelectItem>
                    <SelectItem value="1">1.0x</SelectItem>
                    <SelectItem value="1.25">1.25x</SelectItem>
                    <SelectItem value="1.5">1.5x</SelectItem>
                    <SelectItem value="2">2.0x</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleWebcam}
                className={`text-white hover:text-primary-400 ${showWebcam ? 'bg-primary-500/20' : ''}`}
              >
                <VideoIcon className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleFullscreen}
                className="text-white hover:text-primary-400"
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Video Info */}
      <Card className="bg-gray-800 border-gray-700 rounded-none border-l-0 border-r-0 border-b-0">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-2">{video.title}</h2>
              <div className="flex items-center space-x-4 text-gray-400 mb-2">
                <span className="text-primary-400 font-medium">{video.artist.name}</span>
                <span>•</span>
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {new Date(video.createdAt).toLocaleDateString('ko-KR')}
                </span>
                <span>•</span>
                <span className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {video.practiceCount || 0}회 연습
                </span>
              </div>
              {video.description && (
                <p className="text-gray-300 leading-relaxed">{video.description}</p>
              )}
            </div>
            
            <div className="flex flex-col items-end space-y-2 ml-6">
              {video.bpm && (
                <Badge variant="secondary" className="bg-primary-500/20 text-primary-400">
                  BPM {formatBPM(video.bpm)}
                </Badge>
              )}
              {video.duration && (
                <Badge variant="outline" className="border-gray-600 text-gray-400">
                  {formatTime(video.duration)}
                </Badge>
              )}
            </div>
          </div>
          
          <div className="text-sm text-gray-400">
            업로더: {video.uploader.firstName} {video.uploader.lastName}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
