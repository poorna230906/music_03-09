import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, Observable, Subject, fromEvent, combineLatest } from 'rxjs';
import { map, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Song, Playlist } from '../models/music.model';

@Injectable({ providedIn: 'root' })
export class MusicService {
  private http = inject(HttpClient);
  private snackBar = inject(MatSnackBar);

  // --- RxJS Observables for all playback state ---
  private currentTrackSubject = new BehaviorSubject<Song | null>(null);
  private isPlayingSubject    = new BehaviorSubject<boolean>(false);
  private currentTimeSubject  = new BehaviorSubject<number>(0);
  private durationSubject     = new BehaviorSubject<number>(0);
  private volumeSubject       = new BehaviorSubject<number>(0.8);
  private playlistSubject     = new BehaviorSubject<Song[]>([]);
  private currentIndexSubject = new BehaviorSubject<number>(-1);
  private destroy$            = new Subject<void>();

  // Public observable streams
  currentTrack$  = this.currentTrackSubject.asObservable();
  isPlaying$     = this.isPlayingSubject.asObservable();
  currentTime$   = this.currentTimeSubject.asObservable();
  duration$      = this.durationSubject.asObservable();
  volume$        = this.volumeSubject.asObservable();
  playlist$      = this.playlistSubject.asObservable();
  currentIndex$  = this.currentIndexSubject.asObservable();

  // Derived observable: progress percentage (0–100)
  progressPercent$: Observable<number> = combineLatest([
    this.currentTime$, this.duration$
  ]).pipe(
    map(([time, dur]) => (dur > 0 ? (time / dur) * 100 : 0)),
    distinctUntilChanged()
  );

  private audio = new Audio();

  constructor() {
    this.wireAudioEvents();
    this.audio.volume = this.volumeSubject.getValue();
  }

  private wireAudioEvents() {
    fromEvent(this.audio, 'timeupdate').pipe(takeUntil(this.destroy$))
      .subscribe(() => this.currentTimeSubject.next(this.audio.currentTime));

    fromEvent(this.audio, 'durationchange').pipe(takeUntil(this.destroy$))
      .subscribe(() => this.durationSubject.next(this.audio.duration || 0));

    fromEvent(this.audio, 'ended').pipe(takeUntil(this.destroy$))
      .subscribe(() => this.next());

    fromEvent(this.audio, 'play').pipe(takeUntil(this.destroy$))
      .subscribe(() => this.isPlayingSubject.next(true));

    fromEvent(this.audio, 'pause').pipe(takeUntil(this.destroy$))
      .subscribe(() => this.isPlayingSubject.next(false));

    fromEvent(this.audio, 'error').pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isPlayingSubject.next(false);
        this.snackBar.open('⚠ Playback error — track unavailable', 'OK', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      });
  }

  // Getters for synchronous reads in templates
  get currentTrack(): Song | null  { return this.currentTrackSubject.getValue(); }
  get isPlaying(): boolean          { return this.isPlayingSubject.getValue(); }
  get currentTime(): number         { return this.currentTimeSubject.getValue(); }
  get duration(): number            { return this.durationSubject.getValue(); }
  get volume(): number              { return this.volumeSubject.getValue(); }

  play(song: Song, songList?: Song[]) {
    if (songList) {
      this.playlistSubject.next(songList);
      const idx = songList.findIndex(s => s.id === song.id);
      this.currentIndexSubject.next(idx);
    }
    this.currentTrackSubject.next(song);
    if (song.audioUrl) {
      this.audio.src = song.audioUrl;
      this.audio.play().catch(() => {
        this.snackBar.open('⚠ Could not play track', 'OK', { duration: 3000 });
      });
    } else {
      this.snackBar.open('ℹ No audio URL for this track', 'OK', { duration: 2000 });
    }
  }

  togglePlay() {
    if (this.audio.paused) {
      this.audio.play().catch(() =>
        this.snackBar.open('⚠ Playback error', 'OK', { duration: 2000 })
      );
    } else {
      this.audio.pause();
    }
  }

  next() {
    const list = this.playlistSubject.getValue();
    if (!list.length) return;
    const next = (this.currentIndexSubject.getValue() + 1) % list.length;
    this.currentIndexSubject.next(next);
    this.play(list[next]);
  }

  prev() {
    const list = this.playlistSubject.getValue();
    if (!list.length) return;
    const prev = (this.currentIndexSubject.getValue() - 1 + list.length) % list.length;
    this.currentIndexSubject.next(prev);
    this.play(list[prev]);
  }

  seek(time: number) { this.audio.currentTime = time; }

  setVolume(vol: number) {
    this.volumeSubject.next(vol);
    this.audio.volume = vol;
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  // HttpClient: fetch mock song data (demonstrates HttpClient + Observables)
  fetchSongs(): Observable<Song[]> {
    return this.http.get<Song[]>('/mock-data/songs.json');
  }

  fetchPlaylists(): Observable<Playlist[]> {
    return this.http.get<Playlist[]>('/mock-data/playlists.json');
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
