import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, AsyncPipe, SlicePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, Observable } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Song, Genre, Playlist } from '../../models/music.model';
import { MusicService } from '../../services/music';
import { NowPlayingDirective } from '../../directives/now-playing.directive';
import { DurationFormatPipe } from '../../pipes/duration-format.pipe';

// ---- MatDialog: Delete Confirmation Dialog ----
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <div style="background:#1a1a1a;color:#fff;padding:24px;border-radius:12px;max-width:340px">
      <h3 mat-dialog-title style="margin:0 0 12px;font-size:18px;">Delete Playlist?</h3>
      <mat-dialog-content style="color:#b3b3b3;font-size:14px;padding:0 !important">
        Are you sure you want to delete <strong style="color:#fff">"{{ data.name }}"</strong>? This action cannot be undone.
      </mat-dialog-content>
      <mat-dialog-actions align="end" style="margin-top:20px;gap:8px">
        <button mat-stroked-button (click)="ref.close(false)">Cancel</button>
        <button mat-raised-button color="warn" (click)="ref.close(true)">Delete</button>
      </mat-dialog-actions>
    </div>`
})
export class ConfirmDeleteDialogComponent {
  constructor(
    public ref: MatDialogRef<ConfirmDeleteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { name: string }
  ) {}
}

// ---- Main Playlist Manager ----
@Component({
  selector: 'app-playlist-manager',
  standalone: true,
  imports: [
    CommonModule, AsyncPipe, SlicePipe, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatInputModule,
    MatFormFieldModule, MatDialogModule, MatTooltipModule,
    NowPlayingDirective, DurationFormatPipe
  ],
  templateUrl: './playlist-manager.html',
  styleUrl: './playlist-manager.css'
})
export class PlaylistManager implements OnInit, OnDestroy {
  selectedPlaylist: Playlist | null = null;
  showCreateForm = false;
  private destroy$ = new Subject<void>();

  // Reactive Form with validation for creating playlists
  createForm: FormGroup;

  currentTrack$!: Observable<Song | null>;
  isPlaying$!: Observable<boolean>;

  allSongs: Song[] = [
    { id: '1',  title: 'Tum Hi Ho',          artist: 'Arijit Singh',        coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80', duration: '4:22', genre: Genre.Romantic, audioUrl: 'https://cdn.pixabay.com/audio/2024/11/18/audio_97d37b2a9c.mp3' },
    { id: '2',  title: 'Hukum',               artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80', duration: '3:27', genre: Genre.Rock,     audioUrl: 'https://cdn.pixabay.com/audio/2024/09/10/audio_6aeacef6e4.mp3' },
    { id: '3',  title: 'Marali Manasaagide',  artist: 'Sanjith Hegde',       coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80', duration: '4:11', genre: Genre.Romantic, audioUrl: 'https://cdn.pixabay.com/audio/2024/10/29/audio_6e2c7b5f5f.mp3' },
    { id: '4',  title: 'Arabic Kuthu',        artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300&q=80', duration: '4:40', genre: Genre.Pop,      audioUrl: 'https://cdn.pixabay.com/audio/2024/08/19/audio_61e1ad5a26.mp3' },
    { id: '5',  title: 'Rowdy Baby',          artist: 'Dhanush & Dhee',      coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&q=80', duration: '4:44', genre: Genre.Pop,      audioUrl: 'https://cdn.pixabay.com/audio/2024/07/15/audio_e14a2e9e0d.mp3' },
    { id: '6',  title: 'Fear Song',           artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1531928351158-2f736078e0a1?w=300&q=80', duration: '3:15', genre: Genre.Rock,     audioUrl: 'https://cdn.pixabay.com/audio/2024/06/20/audio_79d0cfdc25.mp3' },
    { id: '7',  title: 'Butta Bomma',         artist: 'Armaan Malik',        coverUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=300&q=80', duration: '3:17', genre: Genre.Pop,      audioUrl: 'https://cdn.pixabay.com/audio/2024/05/08/audio_1b2a3c4d5e.mp3' },
    { id: '8',  title: 'Kurchi Madathapetti', artist: 'Thaman S',            coverUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&q=80', duration: '3:35', genre: Genre.Pop,      audioUrl: 'https://cdn.pixabay.com/audio/2024/04/11/audio_aa1b2c3d4e.mp3' },
    { id: '9',  title: 'Manasilaayo',         artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=300&q=80', duration: '4:10', genre: Genre.Rock,     audioUrl: 'https://cdn.pixabay.com/audio/2024/03/25/audio_bb2c3d4e5f.mp3' },
    { id: '10', title: 'Katchi Sera',         artist: 'Sai Abhyankkar',      coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&q=80', duration: '3:05', genre: Genre.Pop,      audioUrl: 'https://cdn.pixabay.com/audio/2024/02/14/audio_cc3d4e5f6a.mp3' },
    { id: '11', title: 'Beevi',               artist: 'Sushin Shyam',        coverUrl: 'https://images.unsplash.com/photo-1517230878791-4d28214057c2?w=300&q=80', duration: '3:52', genre: Genre.Pop,      audioUrl: 'https://cdn.pixabay.com/audio/2024/01/08/audio_dd4e5f6a7b.mp3' },
    { id: '12', title: 'Illuminati',          artist: 'Sushin Shyam',        coverUrl: 'https://images.unsplash.com/photo-1471478331149-c72f17e33c73?w=300&q=80', duration: '3:45', genre: Genre.Rock,     audioUrl: 'https://cdn.pixabay.com/audio/2023/12/05/audio_ee5f6a7b8c.mp3' }
  ];

  playlists: Playlist[] = [
    { id: 'p1', name: 'Romantic Vibes 💕', description: 'Soulful love songs for all moods', coverUrl: '', songs: [this.allSongs[0], this.allSongs[2], this.allSongs[6]] },
    { id: 'p2', name: 'Party Hits 🎉', description: 'High-energy bangers', coverUrl: '', songs: [this.allSongs[1], this.allSongs[3], this.allSongs[4], this.allSongs[7]] },
    { id: 'p3', name: 'Chill Melodies 🌙', description: 'Late night easy listening', coverUrl: '', songs: [this.allSongs[8], this.allSongs[9], this.allSongs[10], this.allSongs[11]] }
  ];

  constructor(
    private fb: FormBuilder,
    public musicService: MusicService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.currentTrack$ = this.musicService.currentTrack$;
    this.isPlaying$ = this.musicService.isPlaying$;
    // Reactive form with validation
    this.createForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(40)]],
      description: ['', [Validators.maxLength(100)]]
    });
  }

  ngOnInit() {
    // Subscribe to track changes via Observable
    this.currentTrack$.pipe(takeUntil(this.destroy$)).subscribe(() => {});
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  get nameControl() { return this.createForm.get('name')!; }
  get descControl()  { return this.createForm.get('description')!; }

  createPlaylist() {
    if (this.createForm.invalid) { this.createForm.markAllAsTouched(); return; }
    const { name, description } = this.createForm.value;
    const newPlaylist: Playlist = {
      id: 'p' + Date.now(), name, description: description || 'My custom playlist', coverUrl: '', songs: []
    };
    this.playlists.push(newPlaylist);
    this.createForm.reset();
    this.showCreateForm = false;
    this.selectedPlaylist = newPlaylist;
    // MatSnackBar notification on create
    this.snackBar.open(`✓ Playlist "${name}" created!`, 'OK', { duration: 3000, panelClass: ['success-snackbar'] });
  }

  confirmDelete(playlist: Playlist, event: Event) {
    event.stopPropagation();
    // MatDialog: confirmation before delete
    const ref = this.dialog.open(ConfirmDeleteDialogComponent, {
      data: { name: playlist.name }, panelClass: 'dark-dialog', width: '360px'
    });
    ref.afterClosed().pipe(takeUntil(this.destroy$)).subscribe(confirmed => {
      if (confirmed) {
        this.playlists = this.playlists.filter(p => p.id !== playlist.id);
        if (this.selectedPlaylist?.id === playlist.id) this.selectedPlaylist = null;
        this.snackBar.open(`🗑 "${playlist.name}" deleted`, 'OK', { duration: 2500 });
      }
    });
  }

  selectPlaylist(playlist: Playlist) {
    this.selectedPlaylist = this.selectedPlaylist?.id === playlist.id ? null : playlist;
  }

  playPlaylist(playlist: Playlist, event?: Event) {
    event?.stopPropagation();
    if (!playlist.songs.length) {
      this.snackBar.open('ℹ Playlist is empty — add some songs first', 'OK', { duration: 2500 });
      return;
    }
    this.musicService.play(playlist.songs[0], playlist.songs);
    this.snackBar.open(`▶ Playing "${playlist.name}"`, undefined, { duration: 2000 });
  }

  playSong(song: Song) {
    if (this.selectedPlaylist) this.musicService.play(song, this.selectedPlaylist.songs);
  }

  addSongToPlaylist(song: Song) {
    if (!this.selectedPlaylist) return;
    if (this.isInPlaylist(song)) return;
    this.selectedPlaylist.songs = [...this.selectedPlaylist.songs, song];
    this.snackBar.open(`+ "${song.title}" added to playlist`, undefined, { duration: 1800 });
  }

  removeSong(song: Song, event: Event) {
    event.stopPropagation();
    if (!this.selectedPlaylist) return;
    this.selectedPlaylist.songs = this.selectedPlaylist.songs.filter(s => s.id !== song.id);
    this.snackBar.open(`Removed "${song.title}"`, undefined, { duration: 1800 });
  }

  isInPlaylist(song: Song): boolean {
    return this.selectedPlaylist?.songs.some(s => s.id === song.id) ?? false;
  }

  isCurrentSong(song: Song): boolean {
    return this.musicService.currentTrack?.id === song.id;
  }

  getCover(playlist: Playlist): string {
    return playlist.songs[0]?.coverUrl || 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80';
  }
}
