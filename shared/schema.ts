import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table for authentication
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table for authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Artists table
export const artists = pgTable("artists", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  genre: varchar("genre", { length: 100 }),
  description: text("description"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Videos table
export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  peertubeVideoId: varchar("peertube_video_id").notNull().unique(),
  peertubeUrl: varchar("peertube_url").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  duration: integer("duration"), // in seconds
  bpm: decimal("bpm", { precision: 5, scale: 2 }),
  uploaderUserId: varchar("uploader_user_id").notNull(),
  artistId: integer("artist_id").notNull(),
  practiceCount: integer("practice_count").default(0),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Practice sections table (auto-generated from BPM analysis)
export const practiceSections = pgTable("practice_sections", {
  id: serial("id").primaryKey(),
  videoId: integer("video_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(), // e.g., "인트로", "버스 1", "코러스 1"
  startTime: decimal("start_time", { precision: 8, scale: 3 }).notNull(), // in seconds
  endTime: decimal("end_time", { precision: 8, scale: 3 }).notNull(), // in seconds
  measures: integer("measures").notNull(), // 4, 8, 12, 16, 32 마디
  sectionType: varchar("section_type", { length: 50 }), // intro, verse, chorus, bridge, outro
  createdAt: timestamp("created_at").defaultNow(),
});

// User practice sessions
export const practiceSessions = pgTable("practice_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  videoId: integer("video_id").notNull(),
  sectionId: integer("section_id"),
  practiceDate: timestamp("practice_date").defaultNow(),
  duration: integer("duration"), // practice duration in seconds
  playbackSpeed: decimal("playback_speed", { precision: 3, scale: 2 }).default('1.00'),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  uploadedVideos: many(videos),
  practiceSessions: many(practiceSessions),
}));

export const artistsRelations = relations(artists, ({ many }) => ({
  videos: many(videos),
}));

export const videosRelations = relations(videos, ({ one, many }) => ({
  uploader: one(users, {
    fields: [videos.uploaderUserId],
    references: [users.id],
  }),
  artist: one(artists, {
    fields: [videos.artistId],
    references: [artists.id],
  }),
  sections: many(practiceSections),
  practiceSessions: many(practiceSessions),
}));

export const practiceSectionsRelations = relations(practiceSections, ({ one, many }) => ({
  video: one(videos, {
    fields: [practiceSections.videoId],
    references: [videos.id],
  }),
  practiceSessions: many(practiceSessions),
}));

export const practiceSessionsRelations = relations(practiceSessions, ({ one }) => ({
  user: one(users, {
    fields: [practiceSessions.userId],
    references: [users.id],
  }),
  video: one(videos, {
    fields: [practiceSessions.videoId],
    references: [videos.id],
  }),
  section: one(practiceSections, {
    fields: [practiceSessions.sectionId],
    references: [practiceSections.id],
  }),
}));

// Zod schemas
export const insertArtistSchema = createInsertSchema(artists).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  id: true,
  peertubeVideoId: true,
  peertubeUrl: true,
  thumbnailUrl: true,
  duration: true,
  bpm: true,
  practiceCount: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPracticeSectionSchema = createInsertSchema(practiceSections).omit({
  id: true,
  createdAt: true,
});

export const insertPracticeSessionSchema = createInsertSchema(practiceSessions).omit({
  id: true,
  practiceDate: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertArtist = z.infer<typeof insertArtistSchema>;
export type Artist = typeof artists.$inferSelect;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type Video = typeof videos.$inferSelect;
export type InsertPracticeSection = z.infer<typeof insertPracticeSectionSchema>;
export type PracticeSection = typeof practiceSections.$inferSelect;
export type InsertPracticeSession = z.infer<typeof insertPracticeSessionSchema>;
export type PracticeSession = typeof practiceSessions.$inferSelect;
