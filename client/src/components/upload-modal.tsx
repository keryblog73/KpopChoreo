import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { CloudUpload, Upload, X, CheckCircle, AlertCircle } from "lucide-react";
import type { Artist } from "@shared/schema";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UploadModal({ isOpen, onClose }: UploadModalProps) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<'idle' | 'uploading' | 'analyzing' | 'complete' | 'error'>('idle');
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    artistId: "",
  });

  const { data: artists } = useQuery({
    queryKey: ["/api/artists"],
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: FormData) => {
      setIsUploading(true);
      setUploadStage('uploading');
      setUploadProgress(0);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            setUploadStage('analyzing');
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      try {
        const response = await apiRequest("POST", "/api/videos/upload", data);
        clearInterval(progressInterval);
        setUploadProgress(100);
        setUploadStage('complete');
        return response;
      } catch (error) {
        clearInterval(progressInterval);
        setUploadStage('error');
        throw error;
      } finally {
        setIsUploading(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/videos"] });
      toast({
        title: "업로드 완료",
        description: "동영상이 성공적으로 업로드되고 BPM 분석이 완료되었습니다.",
      });
      setTimeout(() => {
        handleClose();
      }, 2000);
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
        title: "업로드 실패",
        description: "동영상 업로드에 실패했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    },
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const validateFile = (file: File) => {
    const allowedTypes = ['video/mp4', 'video/mov', 'video/avi'];
    const maxSize = 500 * 1024 * 1024; // 500MB

    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "파일 형식 오류",
        description: "MP4, MOV, AVI 파일만 업로드 가능합니다.",
        variant: "destructive",
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: "파일 크기 오류",
        description: "파일 크기는 500MB 이하여야 합니다.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      toast({
        title: "파일 선택 필요",
        description: "업로드할 동영상 파일을 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.title.trim()) {
      toast({
        title: "제목 입력 필요",
        description: "동영상 제목을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.artistId) {
      toast({
        title: "아티스트 선택 필요",
        description: "아티스트를 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    const uploadData = new FormData();
    uploadData.append('video', file);
    uploadData.append('title', formData.title);
    uploadData.append('description', formData.description);
    uploadData.append('artistId', formData.artistId);

    uploadMutation.mutate(uploadData);
  };

  const handleClose = () => {
    if (isUploading) return;
    
    setFile(null);
    setFormData({ title: "", description: "", artistId: "" });
    setUploadProgress(0);
    setUploadStage('idle');
    onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getUploadStatusMessage = () => {
    switch (uploadStage) {
      case 'uploading':
        return '동영상 업로드 중...';
      case 'analyzing':
        return 'BPM 분석 및 구간 생성 중...';
      case 'complete':
        return '업로드 완료!';
      case 'error':
        return '업로드 실패';
      default:
        return '';
    }
  };

  const getProgressColor = () => {
    switch (uploadStage) {
      case 'complete':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gradient-to-r from-primary-500 to-pink-500';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-pink-500 bg-clip-text text-transparent">
              안무 동영상 업로드
            </DialogTitle>
            {!isUploading && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </Button>
            )}
          </div>
          <p className="text-gray-400">새로운 K-pop 안무를 공유해보세요</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div>
            <Label className="block text-sm font-medium text-gray-300 mb-2">
              동영상 파일
            </Label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                dragActive
                  ? 'border-primary-500 bg-primary-500/10'
                  : file
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-gray-600 hover:border-primary-500'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <input
                id="file-input"
                type="file"
                accept="video/mp4,video/mov,video/avi"
                onChange={handleFileChange}
                className="hidden"
                disabled={isUploading}
              />
              
              {file ? (
                <div className="space-y-2">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                  <p className="text-green-400 font-medium">{file.name}</p>
                  <p className="text-sm text-gray-400">{formatFileSize(file.size)}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <CloudUpload className="h-12 w-12 text-gray-400 mx-auto" />
                  <p className="text-gray-400">동영상을 드래그하거나 클릭하여 업로드</p>
                  <p className="text-sm text-gray-500">MP4, MOV, AVI 지원 (최대 500MB)</p>
                </div>
              )}
            </div>
          </div>

          {/* Video Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                제목 *
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="안무 제목을 입력하세요"
                className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-primary-500"
                disabled={isUploading}
                required
              />
            </div>
            
            <div>
              <Label htmlFor="artist" className="block text-sm font-medium text-gray-300 mb-2">
                아티스트 *
              </Label>
              <Select 
                value={formData.artistId} 
                onValueChange={(value) => setFormData({ ...formData, artistId: value })}
                disabled={isUploading}
              >
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white focus:border-primary-500">
                  <SelectValue placeholder="아티스트를 선택하세요" />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {(artists || []).map((artist: Artist) => (
                    <SelectItem key={artist.id} value={artist.id.toString()}>
                      {artist.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
              설명
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="안무에 대한 설명을 입력하세요"
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-primary-500 resize-none"
              rows={4}
              disabled={isUploading}
            />
          </div>

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300 flex items-center">
                  {uploadStage === 'complete' ? (
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  ) : uploadStage === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                  ) : (
                    <Upload className="h-4 w-4 text-primary-400 mr-2 animate-pulse" />
                  )}
                  {getUploadStatusMessage()}
                </span>
                <span className="text-primary-400 font-medium">{uploadProgress}%</span>
              </div>
              <Progress 
                value={uploadProgress} 
                className="w-full h-2"
              />
              {uploadStage === 'analyzing' && (
                <p className="text-sm text-gray-400 text-center">
                  동영상을 분석하여 BPM과 연습 구간을 자동으로 생성하고 있습니다...
                </p>
              )}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isUploading}
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700 disabled:opacity-50"
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={isUploading || !file || !formData.title.trim() || !formData.artistId}
              className="flex-1 bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-600 disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Upload className="h-4 w-4 mr-2 animate-pulse" />
                  업로드 중...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  업로드 시작
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
