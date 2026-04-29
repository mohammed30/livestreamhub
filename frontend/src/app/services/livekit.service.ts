import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Room, RoomEvent, VideoPresets, Track, Participant, RemoteTrack, RemoteTrackPublication } from 'livekit-client';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LivekitService {
  private room: Room | null = null;
  private apiBaseUrl = 'http://127.0.0.1:9090/api/rooms';
  private livekitUrl = 'ws://127.0.0.1:7880';
  private isJoining = false;

  private participantsSubject = new BehaviorSubject<Participant[]>([]);
  participants$ = this.participantsSubject.asObservable();

  constructor(private http: HttpClient) {}
  
  getActiveRooms(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiBaseUrl}/active`);
  }

  async joinRoom(roomName: String, identity: string, name: string): Promise<Room> {
    if (this.isJoining) throw new Error('Already joining a room');
    
    // Cleanup any existing room first
    if (this.room) {
      await this.leaveRoom();
    }

    this.isJoining = true;
    console.time('joinRoom');
    try {
      console.time('fetchToken');
      const tokenResponse: any = await firstValueFrom(
        this.http.post(`${this.apiBaseUrl}/${roomName}/token`, { identity, name })
      );
      console.timeEnd('fetchToken');

      this.room = new Room({
        adaptiveStream: false,
        dynacast: false,
        videoCaptureDefaults: {
          resolution: VideoPresets.h720.resolution,
        },
      });

      console.time('connectRoom');
      await this.room.connect(this.livekitUrl, tokenResponse.token);
      console.timeEnd('connectRoom');
      
      this.setupEventListeners();
      this.updateParticipants();

      // For a better experience, we wait for media to start before finishing the join process
      // this ensures that the local tracks are available for the first UI render
      try {
        await this.room.localParticipant.enableCameraAndMicrophone();
        console.log('Local media enabled successfully');
      } catch (mediaError) {
        console.warn('Failed to access camera/mic:', mediaError);
      }

      this.updateParticipants();
      console.timeEnd('joinRoom');
      return this.room;
    } finally {
      this.isJoining = false;
    }
  }

  private setupEventListeners() {
    if (!this.room) return;

    this.room
      .on(RoomEvent.ParticipantConnected, () => this.updateParticipants())
      .on(RoomEvent.ParticipantDisconnected, () => this.updateParticipants())
      .on(RoomEvent.TrackPublished, () => this.updateParticipants())
      .on(RoomEvent.TrackUnpublished, () => this.updateParticipants())
      .on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
        console.log('Subscribed to track', track.kind, 'from', participant.identity);
      })
      .on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
        console.log('Unsubscribed from track', track.kind);
      });
  }

  private updateParticipants() {
    if (!this.room) {
      console.warn('UpdateParticipants: No room');
      this.participantsSubject.next([]);
      return;
    }
    const remotes = Array.from(this.room.remoteParticipants.values());
    const all = [this.room.localParticipant, ...remotes];
    
    console.warn('UpdateParticipants: Identities:', all.map(p => p.identity).join(', '));
    
    // De-duplicate by identity to prevent UI glitches
    const unique = Array.from(new Map(all.map(p => [p.identity, p])).values());
    this.participantsSubject.next(unique);
  }

  async leaveRoom() {
    if (this.room) {
      await this.room.disconnect();
      this.room = null;
      this.participantsSubject.next([]);
    }
  }
}
