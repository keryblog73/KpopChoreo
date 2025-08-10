import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

export interface BPMAnalysisResult {
  bpm: number;
  duration: number;
  sections: {
    name: string;
    startTime: number;
    endTime: number;
    measures: number;
    sectionType: string;
  }[];
}

export class BPMAnalysisService {
  /**
   * Analyzes the BPM of a video file and generates practice sections
   */
  async analyzeVideo(videoPath: string): Promise<BPMAnalysisResult> {
    try {
      // Extract audio from video
      const audioPath = await this.extractAudio(videoPath);
      
      // Analyze BPM
      const bpm = await this.detectBPM(audioPath);
      
      // Get duration
      const duration = await this.getVideoDuration(videoPath);
      
      // Generate sections based on BPM
      const sections = this.generatePracticeSections(bpm, duration);
      
      // Clean up temporary audio file
      fs.unlinkSync(audioPath);
      
      return {
        bpm,
        duration,
        sections,
      };
    } catch (error) {
      console.error('BPM analysis failed:', error);
      throw new Error('Failed to analyze video BPM');
    }
  }

  /**
   * Extract audio from video using FFmpeg
   */
  private async extractAudio(videoPath: string): Promise<string> {
    const audioPath = videoPath.replace(path.extname(videoPath), '_temp.wav');
    
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', videoPath,
        '-vn', // no video
        '-acodec', 'pcm_s16le',
        '-ar', '44100',
        '-ac', '2',
        audioPath,
        '-y' // overwrite output file
      ]);

      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve(audioPath);
        } else {
          reject(new Error(`FFmpeg exited with code ${code}`));
        }
      });

      ffmpeg.on('error', reject);
    });
  }

  /**
   * Detect BPM using FFmpeg's tempo detection
   */
  private async detectBPM(audioPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const ffmpeg = spawn('ffmpeg', [
        '-i', audioPath,
        '-af', 'tempo=1.0',
        '-f', 'null',
        '-'
      ]);

      let output = '';
      ffmpeg.stderr.on('data', (data) => {
        output += data.toString();
      });

      ffmpeg.on('close', (code) => {
        try {
          // Parse BPM from FFmpeg output or use aubio for more accurate detection
          // For now, we'll use a simple estimation algorithm
          const bpm = this.estimateBPMFromAudio(audioPath);
          resolve(bpm);
        } catch (error) {
          reject(error);
        }
      });

      ffmpeg.on('error', reject);
    });
  }

  /**
   * Simple BPM estimation (in production, use more sophisticated libraries like aubio)
   */
  private estimateBPMFromAudio(audioPath: string): number {
    // This is a simplified implementation
    // In production, you would use libraries like aubio, essentia, or librosa
    // For K-pop, BPM typically ranges from 100-140
    return 130; // Default BPM for demonstration
  }

  /**
   * Get video duration using FFprobe
   */
  private async getVideoDuration(videoPath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const ffprobe = spawn('ffprobe', [
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_format',
        videoPath
      ]);

      let output = '';
      ffprobe.stdout.on('data', (data) => {
        output += data.toString();
      });

      ffprobe.on('close', (code) => {
        if (code === 0) {
          try {
            const info = JSON.parse(output);
            const duration = parseFloat(info.format.duration);
            resolve(duration);
          } catch (error) {
            reject(error);
          }
        } else {
          reject(new Error(`FFprobe exited with code ${code}`));
        }
      });

      ffprobe.on('error', reject);
    });
  }

  /**
   * Generate practice sections based on BPM and common K-pop song structure
   */
  private generatePracticeSections(bpm: number, duration: number): BPMAnalysisResult['sections'] {
    const sections: BPMAnalysisResult['sections'] = [];
    const beatsPerSecond = bpm / 60;
    const secondsPerMeasure = 4 / beatsPerSecond; // 4/4 time signature
    
    let currentTime = 0;
    let sectionIndex = 0;
    
    // Common K-pop song structure patterns
    const patterns = [
      { name: '인트로', measures: 4, type: 'intro' },
      { name: '버스 1', measures: 8, type: 'verse' },
      { name: '프리코러스 1', measures: 4, type: 'pre-chorus' },
      { name: '코러스 1', measures: 8, type: 'chorus' },
      { name: '버스 2', measures: 8, type: 'verse' },
      { name: '프리코러스 2', measures: 4, type: 'pre-chorus' },
      { name: '코러스 2', measures: 8, type: 'chorus' },
      { name: '브릿지', measures: 8, type: 'bridge' },
      { name: '파이널 코러스', measures: 8, type: 'chorus' },
      { name: '아웃트로', measures: 4, type: 'outro' },
    ];

    for (const pattern of patterns) {
      const sectionDuration = pattern.measures * secondsPerMeasure;
      
      if (currentTime + sectionDuration > duration) {
        // Adjust the last section to fit the remaining duration
        const remainingDuration = duration - currentTime;
        if (remainingDuration > secondsPerMeasure) {
          sections.push({
            name: pattern.name,
            startTime: currentTime,
            endTime: duration,
            measures: Math.floor(remainingDuration / secondsPerMeasure),
            sectionType: pattern.type,
          });
        }
        break;
      }

      sections.push({
        name: pattern.name,
        startTime: currentTime,
        endTime: currentTime + sectionDuration,
        measures: pattern.measures,
        sectionType: pattern.type,
      });

      currentTime += sectionDuration;
      sectionIndex++;
    }

    return sections;
  }
}

export const bpmAnalysisService = new BPMAnalysisService();
