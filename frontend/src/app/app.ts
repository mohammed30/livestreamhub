import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MeetingComponent } from './components/meeting/meeting.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MeetingComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('live-stream-frontend');
}
