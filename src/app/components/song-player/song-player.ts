import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MusicService } from '../../services/music';
import { Song } from '../../models/music.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-song-player',
  standalone: true,
  imports: [CommonModule, AsyncPipe, MatIconModule, MatButtonModule, MatTooltipModule],
  templateUrl: './song-player.html',
  styleUrls: ['./song-player.css']
})
export class SongPlayerComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  currentTrack$!: Observable<Song | null>;
  isPlaying$!: Observable<boolean>;

  constructor(public musicService: MusicService) {
    this.currentTrack$ = this.musicService.currentTrack$;
    this.isPlaying$ = this.musicService.isPlaying$;
  }

  ngOnInit() {
    this.currentTrack$.pipe(takeUntil(this.destroy$)).subscribe((track: any) => {
      document.title = track ? `▶ ${track.title} — Harmony Stream` : 'Harmony Stream';
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Synchronous getters for template bindings
  get currentTime(): number { return this.musicService.currentTime; }
  get duration(): number { return this.musicService.duration; }
  get volume(): number { return this.musicService.volume; }
  get volumePercent(): number { return Math.round(this.musicService.volume * 100); }

  get progressPercent(): number {
    return this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
  }

  onSeekInput(event: Event) {
    const v = parseFloat((event.target as HTMLInputElement).value);
    this.musicService.seek(v);
  }

  onVolumeInput(event: Event) {
    const v = parseFloat((event.target as HTMLInputElement).value) / 100;
    this.musicService.setVolume(v);
  }
}