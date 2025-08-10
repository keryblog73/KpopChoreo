import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Music, Repeat, Flag, FlagOff, Play } from "lucide-react";
import type { Video, Artist, User, PracticeSection } from "@shared/schema";

interface PracticeSidebarProps {
  video: Video & { artist: Artist; uploader: User; sections: PracticeSection[] };
  onSectionSelect: (section: PracticeSection) => void;
  onPracticeSession: (sectionId?: number, duration?: number, playbackSpeed?: number) => void;
}

export default function PracticeSidebar({ video, onSectionSelect, onPracticeSession }: PracticeSidebarProps) {
  const [selectedMeasures, setSelectedMeasures] = useState<number>(4);
  const [currentSection, setCurrentSection] = useState<PracticeSection | null>(null);
  const [repeatMode, setRepeatMode] = useState(false);

  const measureOptions = [4, 8, 12, 16, 32];

  const formatTime = (seconds: string | number) => {
    const time = typeof seconds === 'string' ? parseFloat(seconds) : seconds;
    if (!time || !isFinite(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const remainingSeconds = Math.floor(time % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSectionSelect = (section: PracticeSection) => {
    setCurrentSection(section);
    onSectionSelect(section);
  };

  const handleRepeatSection = () => {
    if (currentSection) {
      setRepeatMode(true);
      onPracticeSession(currentSection.id, 0, 1.0);
    }
  };

  const filteredSections = video.sections.filter(section => 
    selectedMeasures === 0 || section.measures === selectedMeasures
  );

  const getSectionTypeColor = (type: string) => {
    switch (type) {
      case 'intro':
        return 'border-green-500';
      case 'verse':
        return 'border-blue-500';
      case 'pre-chorus':
        return 'border-yellow-500';
      case 'chorus':
        return 'border-pink-500';
      case 'bridge':
        return 'border-purple-500';
      case 'outro':
        return 'border-red-500';
      default:
        return 'border-gray-500';
    }
  };

  const getSectionTypeName = (type: string) => {
    switch (type) {
      case 'intro':
        return '인트로';
      case 'verse':
        return '버스';
      case 'pre-chorus':
        return '프리코러스';
      case 'chorus':
        return '코러스';
      case 'bridge':
        return '브릿지';
      case 'outro':
        return '아웃트로';
      default:
        return type;
    }
  };

  return (
    <div className="w-full lg:w-80 bg-gray-800 border-l border-gray-700">
      {/* Practice Controls */}
      <Card className="bg-gray-800 border-gray-700 rounded-none border-b border-t-0 border-l-0 border-r-0">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-white flex items-center">
            <Music className="h-5 w-5 text-primary-500 mr-2" />
            연습 모드
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Section Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">구간 선택</label>
            <div className="grid grid-cols-2 gap-2">
              {measureOptions.map((measures) => (
                <Button
                  key={measures}
                  variant={selectedMeasures === measures ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedMeasures(measures)}
                  className={
                    selectedMeasures === measures
                      ? "bg-primary-600 hover:bg-primary-700 text-white"
                      : "border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
                  }
                >
                  {measures}마디
                </Button>
              ))}
            </div>
          </div>

          {/* Current Section Info */}
          {currentSection && (
            <Card className="bg-gray-700 border-gray-600">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">현재 구간:</span>
                    <span className="text-white font-medium">{currentSection.name}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">시간:</span>
                    <span className="text-white font-medium">
                      {formatTime(currentSection.startTime)} - {formatTime(currentSection.endTime)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-300">마디:</span>
                    <Badge variant="secondary" className="bg-primary-500/20 text-primary-400">
                      {currentSection.measures}마디
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Repeat Controls */}
          <div className="space-y-3">
            <Button 
              onClick={handleRepeatSection}
              disabled={!currentSection}
              className="w-full bg-gradient-to-r from-pink-500 to-primary-500 hover:from-pink-600 hover:to-primary-600 disabled:from-gray-600 disabled:to-gray-600"
            >
              <Repeat className="h-4 w-4 mr-2" />
              구간 반복 재생
            </Button>
            
            <div className="grid grid-cols-2 gap-2">
              <Button 
                variant="outline"
                size="sm"
                className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
              >
                <Flag className="h-3 w-3 mr-1" />
                시작점
              </Button>
              <Button 
                variant="outline"
                size="sm"
                className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
              >
                <FlagOff className="h-3 w-3 mr-1" />
                끝점
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Auto-generated Sections */}
      <Card className="bg-gray-800 border-gray-700 rounded-none border-b-0 border-t-0 border-l-0 border-r-0 flex-1">
        <CardHeader>
          <CardTitle className="text-lg font-medium text-white flex items-center">
            <Music className="h-5 w-5 text-primary-500 mr-2" />
            자동 생성 구간
            <Badge variant="secondary" className="ml-2 text-xs">
              {filteredSections.length}개
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {filteredSections.length === 0 ? (
              <div className="p-4 text-center text-gray-400">
                <Music className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>해당 마디수의 구간이 없습니다</p>
              </div>
            ) : (
              filteredSections.map((section, index) => (
                <div
                  key={section.id}
                  onClick={() => handleSectionSelect(section)}
                  className={`p-3 m-2 rounded-lg cursor-pointer transition-all hover:bg-gray-600 border-l-4 ${
                    currentSection?.id === section.id 
                      ? 'bg-gray-600 ' + getSectionTypeColor(section.sectionType || 'default')
                      : 'bg-gray-700 ' + getSectionTypeColor(section.sectionType || 'default')
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-white">{section.name}</span>
                    <div className="flex items-center gap-1">
                      <Badge 
                        variant="outline" 
                        className="text-xs border-gray-500 text-gray-400"
                      >
                        {section.measures}마디
                      </Badge>
                      {section.sectionType && (
                        <Badge 
                          variant="secondary" 
                          className="text-xs bg-gray-600 text-gray-300"
                        >
                          {getSectionTypeName(section.sectionType)}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    {formatTime(section.startTime)} - {formatTime(section.endTime)}
                  </div>
                  {currentSection?.id === section.id && (
                    <Button
                      size="sm"
                      className="mt-2 w-full bg-primary-600 hover:bg-primary-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRepeatSection();
                      }}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      재생
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
