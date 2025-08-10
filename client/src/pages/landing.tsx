import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Music, Users, Star } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900">
      {/* Navigation */}
      <nav className="bg-gray-800/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-pink-500 bg-clip-text text-transparent">
                K-Dance Studio
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={handleLogin}
                className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600"
              >
                로그인
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 to-pink-900/30"></div>
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              케이팝 안무를
              <span className="block bg-gradient-to-r from-primary-400 to-pink-400 bg-clip-text text-transparent">
                완벽하게 마스터하세요
              </span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              AI 기반 BPM 분석과 구간별 연습 시스템으로 
              좋아하는 K-pop 아티스트의 안무를 단계별로 배워보세요
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={handleLogin}
                className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600 text-white px-8 py-4 text-lg"
              >
                <Play className="mr-2 h-5 w-5" />
                지금 시작하기
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 text-lg"
              >
                데모 보기
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-gray-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              왜 K-Dance Studio인가요?
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              전문적인 도구와 AI 기술로 더 효과적인 안무 연습을 경험하세요
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardHeader>
                <Music className="h-12 w-12 text-primary-400 mb-4" />
                <CardTitle className="text-white">AI BPM 분석</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  업로드된 동영상을 자동으로 분석하여 정확한 BPM과 
                  4/8/12/16/32마디 구간을 생성합니다
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardHeader>
                <Play className="h-12 w-12 text-pink-400 mb-4" />
                <CardTitle className="text-white">구간별 연습</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  어려운 부분을 반복 연습하고 속도를 조절하여 
                  단계적으로 실력을 향상시킬 수 있습니다
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardHeader>
                <Users className="h-12 w-12 text-green-400 mb-4" />
                <CardTitle className="text-white">웹캠 연동</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  원본 영상과 본인의 모습을 2분할로 비교하며 
                  정확한 동작을 익힐 수 있습니다
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-gradient-to-r from-primary-600 to-pink-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-white mb-2">500+</div>
              <div className="text-primary-100">안무 동영상</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">10,000+</div>
              <div className="text-primary-100">등록 사용자</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">50,000+</div>
              <div className="text-primary-100">연습 세션</div>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Artists */}
      <div className="py-24 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              인기 아티스트
            </h2>
            <p className="text-xl text-gray-400">
              전 세계가 사랑하는 K-pop 아티스트들의 안무를 배워보세요
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {['NewJeans', 'aespa', 'LE SSERAFIM', 'ITZY', 'IVE', 'BTS'].map((artist) => (
              <div key={artist} className="text-center group cursor-pointer">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-pink-500 rounded-full mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Star className="h-8 w-8 text-white" />
                </div>
                <p className="text-white font-medium group-hover:text-primary-400 transition-colors">
                  {artist}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-gradient-to-br from-gray-900 via-purple-900 to-pink-900">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            지금 바로 시작하세요
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            무료로 가입하고 좋아하는 K-pop 안무를 마스터해보세요
          </p>
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="bg-gradient-to-r from-primary-500 to-pink-500 hover:from-primary-600 hover:to-pink-600 text-white px-12 py-4 text-lg"
          >
            무료로 시작하기
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 border-t border-gray-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-pink-500 bg-clip-text text-transparent mb-4">
              K-Dance Studio
            </h3>
            <p className="text-gray-400 mb-4">
              케이팝 안무 연습의 새로운 경험
            </p>
            <p className="text-sm text-gray-500">
              © 2024 K-Dance Studio. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
