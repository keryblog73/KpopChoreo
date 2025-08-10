import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';

export interface PeerTubeConfig {
  baseUrl: string;
  username: string;
  password: string;
  clientId?: string;
  clientSecret?: string;
}

export interface PeerTubeVideo {
  id: string;
  uuid: string;
  name: string;
  description: string;
  thumbnailPath: string;
  embedPath: string;
  views: number;
  duration: number;
  createdAt: string;
  updatedAt: string;
}

export interface UploadVideoData {
  name: string;
  description?: string;
  category?: number;
  licence?: number;
  language?: string;
  tags?: string[];
  channelId: number;
  privacy?: number; // 1=Public, 2=Unlisted, 3=Private
}

export class PeerTubeService {
  private config: PeerTubeConfig;
  private accessToken?: string;
  private refreshToken?: string;
  private tokenExpiry?: Date;

  constructor(config: PeerTubeConfig) {
    this.config = {
      baseUrl: process.env.PEERTUBE_BASE_URL || config.baseUrl,
      username: process.env.PEERTUBE_USERNAME || config.username,
      password: process.env.PEERTUBE_PASSWORD || config.password,
      clientId: process.env.PEERTUBE_CLIENT_ID || config.clientId,
      clientSecret: process.env.PEERTUBE_CLIENT_SECRET || config.clientSecret,
    };
  }

  /**
   * Authenticate with PeerTube and get access token
   */
  async authenticate(): Promise<void> {
    try {
      // Get client credentials if not provided
      if (!this.config.clientId || !this.config.clientSecret) {
        await this.getClientCredentials();
      }

      const response = await fetch(`${this.config.baseUrl}/api/v1/users/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: this.config.clientId!,
          client_secret: this.config.clientSecret!,
          grant_type: 'password',
          response_type: 'code',
          username: this.config.username,
          password: this.config.password,
        }),
      });

      if (!response.ok) {
        throw new Error(`PeerTube authentication failed: ${response.statusText}`);
      }

      const data = await response.json() as any;
      this.accessToken = data.access_token;
      this.refreshToken = data.refresh_token;
      this.tokenExpiry = new Date(Date.now() + data.expires_in * 1000);
    } catch (error) {
      console.error('PeerTube authentication error:', error);
      throw new Error('Failed to authenticate with PeerTube');
    }
  }

  /**
   * Get client credentials from PeerTube
   */
  private async getClientCredentials(): Promise<void> {
    const response = await fetch(`${this.config.baseUrl}/api/v1/oauth-clients/local`);
    if (!response.ok) {
      throw new Error('Failed to get PeerTube client credentials');
    }

    const data = await response.json() as any;
    this.config.clientId = data.client_id;
    this.config.clientSecret = data.client_secret;
  }

  /**
   * Ensure we have a valid access token
   */
  private async ensureAuthenticated(): Promise<void> {
    if (!this.accessToken || !this.tokenExpiry || new Date() >= this.tokenExpiry) {
      await this.authenticate();
    }
  }

  /**
   * Upload a video to PeerTube
   */
  async uploadVideo(filePath: string, videoData: UploadVideoData): Promise<PeerTubeVideo> {
    await this.ensureAuthenticated();

    const form = new FormData();
    form.append('videofile', fs.createReadStream(filePath));
    form.append('name', videoData.name);
    
    if (videoData.description) form.append('description', videoData.description);
    if (videoData.category) form.append('category', videoData.category.toString());
    if (videoData.licence) form.append('licence', videoData.licence.toString());
    if (videoData.language) form.append('language', videoData.language);
    if (videoData.tags) form.append('tags', videoData.tags.join(','));
    if (videoData.privacy) form.append('privacy', videoData.privacy.toString());
    
    form.append('channelId', videoData.channelId.toString());

    const response = await fetch(`${this.config.baseUrl}/api/v1/videos/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        ...form.getHeaders(),
      },
      body: form,
    });

    if (!response.ok) {
      throw new Error(`Video upload failed: ${response.statusText}`);
    }

    const data = await response.json() as any;
    return {
      id: data.video.id,
      uuid: data.video.uuid,
      name: data.video.name,
      description: data.video.description,
      thumbnailPath: data.video.thumbnailPath,
      embedPath: data.video.embedPath,
      views: data.video.views,
      duration: data.video.duration,
      createdAt: data.video.createdAt,
      updatedAt: data.video.updatedAt,
    };
  }

  /**
   * Get video information by ID
   */
  async getVideo(videoId: string): Promise<PeerTubeVideo | null> {
    await this.ensureAuthenticated();

    const response = await fetch(`${this.config.baseUrl}/api/v1/videos/${videoId}`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to get video: ${response.statusText}`);
    }

    const data = await response.json() as any;
    return {
      id: data.id,
      uuid: data.uuid,
      name: data.name,
      description: data.description,
      thumbnailPath: data.thumbnailPath,
      embedPath: data.embedPath,
      views: data.views,
      duration: data.duration,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    };
  }

  /**
   * Delete a video from PeerTube
   */
  async deleteVideo(videoId: string): Promise<void> {
    await this.ensureAuthenticated();

    const response = await fetch(`${this.config.baseUrl}/api/v1/videos/${videoId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete video: ${response.statusText}`);
    }
  }

  /**
   * Get user's default channel
   */
  async getDefaultChannel(): Promise<{ id: number; name: string }> {
    await this.ensureAuthenticated();

    const response = await fetch(`${this.config.baseUrl}/api/v1/accounts/${this.config.username}/video-channels`, {
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get channels: ${response.statusText}`);
    }

    const data = await response.json() as any;
    if (data.data && data.data.length > 0) {
      return {
        id: data.data[0].id,
        name: data.data[0].name,
      };
    }

    throw new Error('No channels found for user');
  }

  /**
   * Get embed URL for a video
   */
  getEmbedUrl(videoUuid: string): string {
    return `${this.config.baseUrl}/videos/embed/${videoUuid}`;
  }

  /**
   * Get direct video URL
   */
  getVideoUrl(videoUuid: string): string {
    return `${this.config.baseUrl}/videos/watch/${videoUuid}`;
  }
}

// Default PeerTube service instance
export const peertubeService = new PeerTubeService({
  baseUrl: process.env.PEERTUBE_BASE_URL || 'http://localhost:9000',
  username: process.env.PEERTUBE_USERNAME || 'admin',
  password: process.env.PEERTUBE_PASSWORD || 'admin',
});
