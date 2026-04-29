import { Component, OnDestroy, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LivekitService } from '../../services/livekit.service';
import { Participant, RoomEvent, Track, TrackPublication } from 'livekit-client';
import { interval, startWith, switchMap, Subscription } from 'rxjs';

import { ParticipantTileComponent } from '../participant-tile/participant-tile.component';

@Component({
  selector: 'app-meeting',
  standalone: true,
  imports: [CommonModule, FormsModule, ParticipantTileComponent],
  templateUrl: './meeting.component.html',
  styleUrls: ['./meeting.component.css']
})
export class MeetingComponent implements OnInit, OnDestroy {
  private livekitService = inject(LivekitService);
  private cdr = inject(ChangeDetectorRef);
  
  roomName = '';
  userName = '';
  connected = false;
  isJoining = false;
  micEnabled = true;
  camEnabled = true;

  activeRooms: any[] = [];
  private roomsSubscription?: Subscription;

  participants$ = this.livekitService.participants$;

  constructor() {
    this.participants$.subscribe(p => {
      console.log('MeetingComponent: Received participants:', p.length);
    });
  }

  ngOnInit() {
    this.roomsSubscription = interval(5000)
      .pipe(
        startWith(0),
        switchMap(() => this.livekitService.getActiveRooms())
      )
      .subscribe(rooms => {
        this.activeRooms = rooms;
      });
  }

  async join() {
    if (!this.roomName || !this.userName || this.isJoining) return;
    this.isJoining = true;
    try {
      await this.livekitService.joinRoom(
        this.roomName, 
        'user-' + Math.random().toString(36).substring(7), 
        this.userName
      );
      this.connected = true;
      this.cdr.detectChanges();
    } catch (e: any) {
      console.error('Failed to join room', e);
      const msg = e.message || 'Unknown error';
      alert(`Could not connect to room: ${msg}`);
    } finally {
      this.isJoining = false;
      this.cdr.detectChanges();
    }
  }

  trackByIdentity(index: number, participant: Participant) {
    return participant.identity;
  }

  selectRoom(name: string) {
    this.roomName = name;
  }

  async leave() {
    await this.livekitService.leaveRoom();
    this.connected = false;
    this.cdr.detectChanges();
  }

  toggleMic() {
    // Implement toggle logic via LiveKit SDK
    this.micEnabled = !this.micEnabled;
  }

  toggleCamera() {
    // Implement toggle logic via LiveKit SDK
    this.camEnabled = !this.camEnabled;
  }

  ngOnDestroy() {
    this.roomsSubscription?.unsubscribe();
    this.leave();
  }
}
