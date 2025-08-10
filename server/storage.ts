import {
  users,
  artists,
  videos,
  practiceSections,
  practiceSessions,
  type User,
  type UpsertUser,
  type Artist,
  type InsertArtist,
  type Video,
  type InsertVideo,
  type PracticeSection,
  type InsertPracticeSection,
  type PracticeSession,
  type InsertPracticeSession,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Artist operations
  getAllArtists(): Promise<Artist[]>;
  getArtist(id: number): Promise<Artist | undefined>;
  createArtist(artist: InsertArtist): Promise<Artist>;
  updateArtist(id: number, artist: Partial<InsertArtist>): Promise<Artist>;
  deleteArtist(id: number): Promise<void>;
  
  // Video operations
  getAllVideos(): Promise<(Video & { artist: Artist; uploader: User })[]>;
  getVideo(id: number): Promise<(Video & { artist: Artist; uploader: User; sections: PracticeSection[] }) | undefined>;
  getVideosByArtist(artistId: number): Promise<Video[]>;
  getVideosByUser(userId: string): Promise<Video[]>;
  createVideo(video: InsertVideo & { peertubeVideoId: string; peertubeUrl: string; thumbnailUrl?: string; duration?: number; bpm?: number }): Promise<Video>;
  updateVideo(id: number, video: Partial<Video>): Promise<Video>;
  deleteVideo(id: number): Promise<void>;
  incrementPracticeCount(videoId: number): Promise<void>;
  
  // Practice section operations
  getVideoSections(videoId: number): Promise<PracticeSection[]>;
  createPracticeSection(section: InsertPracticeSection): Promise<PracticeSection>;
  deleteSectionsByVideo(videoId: number): Promise<void>;
  
  // Practice session operations
  createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession>;
  getUserPracticeSessions(userId: string): Promise<PracticeSession[]>;
  
  // Stats operations
  getStats(): Promise<{
    totalVideos: number;
    totalUsers: number;
    totalPractice: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Artist operations
  async getAllArtists(): Promise<Artist[]> {
    return await db.select().from(artists).orderBy(artists.name);
  }

  async getArtist(id: number): Promise<Artist | undefined> {
    const [artist] = await db.select().from(artists).where(eq(artists.id, id));
    return artist;
  }

  async createArtist(artist: InsertArtist): Promise<Artist> {
    const [newArtist] = await db.insert(artists).values(artist).returning();
    return newArtist;
  }

  async updateArtist(id: number, artist: Partial<InsertArtist>): Promise<Artist> {
    const [updatedArtist] = await db
      .update(artists)
      .set({ ...artist, updatedAt: new Date() })
      .where(eq(artists.id, id))
      .returning();
    return updatedArtist;
  }

  async deleteArtist(id: number): Promise<void> {
    await db.delete(artists).where(eq(artists.id, id));
  }

  // Video operations
  async getAllVideos(): Promise<(Video & { artist: Artist; uploader: User })[]> {
    return await db
      .select()
      .from(videos)
      .leftJoin(artists, eq(videos.artistId, artists.id))
      .leftJoin(users, eq(videos.uploaderUserId, users.id))
      .orderBy(desc(videos.createdAt))
      .then(rows => rows.map(row => ({
        ...row.videos,
        artist: row.artists!,
        uploader: row.users!,
      })));
  }

  async getVideo(id: number): Promise<(Video & { artist: Artist; uploader: User; sections: PracticeSection[] }) | undefined> {
    const [video] = await db
      .select()
      .from(videos)
      .leftJoin(artists, eq(videos.artistId, artists.id))
      .leftJoin(users, eq(videos.uploaderUserId, users.id))
      .where(eq(videos.id, id));

    if (!video) return undefined;

    const sections = await this.getVideoSections(id);

    return {
      ...video.videos,
      artist: video.artists!,
      uploader: video.users!,
      sections,
    };
  }

  async getVideosByArtist(artistId: number): Promise<Video[]> {
    return await db.select().from(videos).where(eq(videos.artistId, artistId));
  }

  async getVideosByUser(userId: string): Promise<Video[]> {
    return await db.select().from(videos).where(eq(videos.uploaderUserId, userId));
  }

  async createVideo(video: InsertVideo & { peertubeVideoId: string; peertubeUrl: string; thumbnailUrl?: string; duration?: number; bpm?: number }): Promise<Video> {
    const [newVideo] = await db.insert(videos).values([video]).returning();
    return newVideo;
  }

  async updateVideo(id: number, video: Partial<Video>): Promise<Video> {
    const [updatedVideo] = await db
      .update(videos)
      .set({ ...video, updatedAt: new Date() })
      .where(eq(videos.id, id))
      .returning();
    return updatedVideo;
  }

  async deleteVideo(id: number): Promise<void> {
    await this.deleteSectionsByVideo(id);
    await db.delete(videos).where(eq(videos.id, id));
  }

  async incrementPracticeCount(videoId: number): Promise<void> {
    await db
      .update(videos)
      .set({ practiceCount: sql`${videos.practiceCount} + 1` })
      .where(eq(videos.id, videoId));
  }

  async getVideosByArtist(artistId: number): Promise<(Video & { artist: Artist; uploader: User })[]> {
    return await db
      .select({
        id: videos.id,
        title: videos.title,
        description: videos.description,
        filePath: videos.filePath,
        thumbnailUrl: videos.thumbnailUrl,
        duration: videos.duration,
        bpm: videos.bpm,
        practiceCount: videos.practiceCount,
        uploaderId: videos.uploaderId,
        artistId: videos.artistId,
        createdAt: videos.createdAt,
        updatedAt: videos.updatedAt,
        artist: {
          id: artists.id,
          name: artists.name,
          genre: artists.genre,
          description: artists.description,
          profileImageUrl: artists.profileImageUrl,
          createdAt: artists.createdAt,
          updatedAt: artists.updatedAt,
        },
        uploader: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          role: users.role,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        },
      })
      .from(videos)
      .innerJoin(artists, eq(videos.artistId, artists.id))
      .innerJoin(users, eq(videos.uploaderId, users.id))
      .where(eq(videos.artistId, artistId))
      .orderBy(desc(videos.createdAt));
  }

  // Practice section operations
  async getVideoSections(videoId: number): Promise<PracticeSection[]> {
    return await db
      .select()
      .from(practiceSections)
      .where(eq(practiceSections.videoId, videoId))
      .orderBy(practiceSections.startTime);
  }

  async createPracticeSection(section: InsertPracticeSection): Promise<PracticeSection> {
    const [newSection] = await db.insert(practiceSections).values(section).returning();
    return newSection;
  }

  async deleteSectionsByVideo(videoId: number): Promise<void> {
    await db.delete(practiceSections).where(eq(practiceSections.videoId, videoId));
  }

  // Practice session operations
  async createPracticeSession(session: InsertPracticeSession): Promise<PracticeSession> {
    const [newSession] = await db.insert(practiceSessions).values(session).returning();
    return newSession;
  }

  async getUserPracticeSessions(userId: string): Promise<PracticeSession[]> {
    return await db
      .select()
      .from(practiceSessions)
      .where(eq(practiceSessions.userId, userId))
      .orderBy(desc(practiceSessions.practiceDate));
  }

  // Stats operations
  async getStats(): Promise<{ totalVideos: number; totalUsers: number; totalPractice: number }> {
    const [videoCount] = await db.select({ count: sql<number>`count(*)` }).from(videos);
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [practiceCount] = await db.select({ count: sql<number>`count(*)` }).from(practiceSessions);

    return {
      totalVideos: videoCount.count,
      totalUsers: userCount.count,
      totalPractice: practiceCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
