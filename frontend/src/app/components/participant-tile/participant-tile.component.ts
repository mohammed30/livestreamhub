import { Component, Input, ElementRef, ViewChild, AfterViewInit, OnDestroy, OnChanges, SimpleChanges, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Participant, Track, TrackPublication, RemoteTrack, RemoteTrackPublication, ParticipantEvent } from 'livekit-client';

@Component({
  selector: 'app-participant-tile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="participant-tile">
      <div #container class="video-container"></div>
      <div class="info-bar">
        <span class="name">{{ participant.name || participant.identity }}</span>
        <div class="status-icons">
          <span *ngIf="!isMicEnabled" class="icon">🔇</span>
          <span *ngIf="!isCamEnabled" class="icon">🚫</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .participant-tile {
      position: relative;
      width: 100%;
      height: 100%;
      background: #1a1a1a;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(0,0,0,0.3);
      transition: transform 0.2s ease;
    }
    .participant-tile:hover {
      transform: scale(1.02);
    }
    .video-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .video-container ::ng-deep video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .info-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 8px 12px;
      background: linear-gradient(transparent, rgba(0,0,0,0.7));
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: white;
      font-size: 0.9rem;
    }
    .name {
      font-weight: 500;
      text-shadow: 0 1px 2px rgba(0,0,0,0.5);
    }
    .status-icons {
      display: flex;
      gap: 5px;
    }
  `]
})
export class ParticipantTileComponent implements AfterViewInit, OnDestroy, OnChanges {
  @Input({ required: true }) participant!: Participant;
  @ViewChild('container') container!: ElementRef<HTMLDivElement>;
  private cdr = inject(ChangeDetectorRef);

  isMicEnabled = true;
  isCamEnabled = true;

  ngAfterViewInit() {
    this.initialAttach();
    this.handleParticipantEvents();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['participant'] && !changes['participant'].isFirstChange()) {
      console.log('Participant changed, re-attaching tracks');
      this.initialAttach();
    }
  }

  private initialAttach() {
    console.log('Initial attach for:', this.participant.identity);
    // Use helper methods to get all tracks
    this.participant.videoTrackPublications.forEach(pub => {
      if (pub.track) this.attachTrack(pub.track);
    });
    this.participant.audioTrackPublications.forEach(pub => {
      if (pub.track) this.attachTrack(pub.track);
    });
    this.updateStatus();
  }

  private handleParticipantEvents() {
    console.warn('Registering events for participant:', this.participant.identity);
    this.participant
      .on(ParticipantEvent.TrackSubscribed, (track: Track) => {
        console.warn('Track subscribed:', track.kind, 'for', this.participant.identity);
        this.attachTrack(track);
      })
      .on(ParticipantEvent.TrackUnsubscribed, (track: Track) => this.detachTrack(track))
      .on(ParticipantEvent.TrackPublished, (pub: TrackPublication) => {
        console.warn('Track published:', pub.kind, 'for', this.participant.identity);
        if (pub.track) {
          this.attachTrack(pub.track);
        }
      })
      .on(ParticipantEvent.TrackMuted, () => this.updateStatus())
      .on(ParticipantEvent.TrackUnmuted, () => this.updateStatus());
  }

  private attachTrack(track: Track) {
    if (track.kind === Track.Kind.Video || track.kind === Track.Kind.Audio) {
      // Check if already attached to avoid duplicates
      const existing = this.container.nativeElement.querySelector(`[data-track-id="${track.sid || track.source}"]`);
      if (existing) return;

      console.warn('Attaching track to DOM:', track.sid, track.kind);
      const element = track.attach();
      if (track.sid) element.setAttribute('data-track-id', track.sid);
      else element.setAttribute('data-track-id', track.source);
      this.container.nativeElement.appendChild(element);
    }
  }

  private detachTrack(track: Track) {
    track.detach().forEach(el => el.remove());
  }

  private updateStatus() {
    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.isMicEnabled = this.participant.isMicrophoneEnabled;
      this.isCamEnabled = this.participant.isCameraEnabled;
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy() {
    this.participant.removeAllListeners();
    // Detach all tracks
    this.participant.trackPublications.forEach(publication => {
      if (publication.track) {
        publication.track.detach().forEach(el => el.remove());
      }
    });
  }
}
