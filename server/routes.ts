import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { bpmAnalysisService } from "./services/bpmAnalysis";
import { peertubeService } from "./services/peertube";
import { insertArtistSchema, insertVideoSchema, insertPracticeSessionSchema } from "@shared/schema";

// Configure multer for video uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/mov', 'video/avi'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only MP4, MOV, and AVI are allowed.'));
    }
  },
});

// Mock authentication middleware (replace with actual OAuth implementation)
const isAuthenticated = (req: any, res: any, next: any) => {
  // TODO: Implement proper OAuth authentication
  // For now, create a mock user
  req.user = {
    claims: {
      sub: '1',
      email: 'user@example.com',
      first_name: 'Test',
      last_name: 'User',
    }
  };
  next();
};

const isAdmin = (req: any, res: any, next: any) => {
  // TODO: Check if user is admin
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes (mocked for now)
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        // Create user if doesn't exist
        const newUser = await storage.upsertUser({
          id: userId,
          email: req.user.claims.email,
          firstName: req.user.claims.first_name,
          lastName: req.user.claims.last_name,
        });
        return res.json(newUser);
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Artist routes
  app.get('/api/artists', async (req, res) => {
    try {
      const artists = await storage.getAllArtists();
      res.json(artists);
    } catch (error) {
      console.error("Error fetching artists:", error);
      res.status(500).json({ message: "Failed to fetch artists" });
    }
  });

  app.post('/api/artists', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const artistData = insertArtistSchema.parse(req.body);
      const artist = await storage.createArtist(artistData);
      res.json(artist);
    } catch (error) {
      console.error("Error creating artist:", error);
      res.status(400).json({ message: "Failed to create artist" });
    }
  });

  app.put('/api/artists/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const artistData = insertArtistSchema.partial().parse(req.body);
      const artist = await storage.updateArtist(id, artistData);
      res.json(artist);
    } catch (error) {
      console.error("Error updating artist:", error);
      res.status(400).json({ message: "Failed to update artist" });
    }
  });

  app.get('/api/artists/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const artist = await storage.getArtist(id);
      if (!artist) {
        return res.status(404).json({ message: "Artist not found" });
      }
      res.json(artist);
    } catch (error) {
      console.error("Error fetching artist:", error);
      res.status(500).json({ message: "Failed to fetch artist" });
    }
  });

  app.delete('/api/artists/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteArtist(id);
      res.json({ message: "Artist deleted successfully" });
    } catch (error) {
      console.error("Error deleting artist:", error);
      res.status(400).json({ message: "Failed to delete artist" });
    }
  });

  // Artist videos route
  app.get('/api/artists/:id/videos', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const videos = await storage.getVideosByArtist(id);
      res.json(videos);
    } catch (error) {
      console.error("Error fetching artist videos:", error);
      res.status(500).json({ message: "Failed to fetch artist videos" });
    }
  });

  // Video routes
  app.get('/api/videos', async (req, res) => {
    try {
      const videos = await storage.getAllVideos();
      res.json(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.get('/api/videos/:id', async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const video = await storage.getVideo(id);
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }
      res.json(video);
    } catch (error) {
      console.error("Error fetching video:", error);
      res.status(500).json({ message: "Failed to fetch video" });
    }
  });

  app.post('/api/videos/upload', isAuthenticated, upload.single('video'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No video file provided" });
      }

      const userId = req.user.claims.sub;
      const videoData = insertVideoSchema.parse(req.body);

      // Get default channel for uploads
      const channel = await peertubeService.getDefaultChannel();

      // Upload to PeerTube
      const peertubeVideo = await peertubeService.uploadVideo(req.file.path, {
        name: videoData.title,
        description: videoData.description || '',
        channelId: channel.id,
        privacy: 1, // Public
      });

      // Analyze BPM and generate sections
      const analysisResult = await bpmAnalysisService.analyzeVideo(req.file.path);

      // Create video record in database
      const video = await storage.createVideo({
        ...videoData,
        uploaderUserId: userId,
        peertubeVideoId: peertubeVideo.uuid,
        peertubeUrl: peertubeService.getVideoUrl(peertubeVideo.uuid),
        thumbnailUrl: `${process.env.PEERTUBE_BASE_URL}${peertubeVideo.thumbnailPath}`,
        duration: analysisResult.duration,
        bpm: analysisResult.bpm,
      });

      // Create practice sections
      for (const section of analysisResult.sections) {
        await storage.createPracticeSection({
          videoId: video.id,
          name: section.name,
          startTime: section.startTime.toString(),
          endTime: section.endTime.toString(),
          measures: section.measures,
          sectionType: section.sectionType,
        });
      }

      // Clean up uploaded file
      fs.unlinkSync(req.file.path);

      res.json({
        video,
        analysisResult,
        peertubeUrl: peertubeService.getEmbedUrl(peertubeVideo.uuid),
      });
    } catch (error) {
      console.error("Error uploading video:", error);
      
      // Clean up file on error
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      res.status(500).json({ message: "Failed to upload video" });
    }
  });

  app.delete('/api/videos/:id', isAuthenticated, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const video = await storage.getVideo(id);
      if (!video) {
        return res.status(404).json({ message: "Video not found" });
      }

      // Check if user is owner or admin
      const user = await storage.getUser(userId);
      if (video.uploaderUserId !== userId && !user?.isAdmin) {
        return res.status(403).json({ message: "Not authorized to delete this video" });
      }

      // Delete from PeerTube
      await peertubeService.deleteVideo(video.peertubeVideoId);

      // Delete from database
      await storage.deleteVideo(id);

      res.json({ message: "Video deleted successfully" });
    } catch (error) {
      console.error("Error deleting video:", error);
      res.status(500).json({ message: "Failed to delete video" });
    }
  });

  // Practice session routes
  app.post('/api/practice-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionData = insertPracticeSessionSchema.parse({
        ...req.body,
        userId,
      });

      const session = await storage.createPracticeSession(sessionData);
      
      // Increment practice count for the video
      await storage.incrementPracticeCount(sessionData.videoId);

      res.json(session);
    } catch (error) {
      console.error("Error creating practice session:", error);
      res.status(400).json({ message: "Failed to create practice session" });
    }
  });

  app.get('/api/practice-sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getUserPracticeSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching practice sessions:", error);
      res.status(500).json({ message: "Failed to fetch practice sessions" });
    }
  });

  // Stats routes
  app.get('/api/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  return httpServer;
}
