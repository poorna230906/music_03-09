import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, AsyncPipe, UpperCasePipe } from '@angular/common';
import { Subject, Observable } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Artist, Song, Genre } from '../../models/music.model';
import { MusicService } from '../../services/music';
import { NowPlayingDirective } from '../../directives/now-playing.directive';
import { AlbumHoverDirective } from '../../directives/album-hover.directive';
import { DurationFormatPipe } from '../../pipes/duration-format.pipe';

// ---- MatDialog: Artist Bio Dialog Component ----
@Component({
  selector: 'app-artist-bio-dialog',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatDialogModule, CommonModule],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <img [src]="data.artist.imageUrl" class="dialog-img" [alt]="data.artist.name">
        <div>
          <h2 mat-dialog-title class="dialog-title">{{ data.artist.name }}</h2>
          <p class="dialog-subtitle">{{ data.artist.topTracks.length }} Top Tracks</p>
        </div>
      </div>
      <mat-dialog-content class="dialog-bio">{{ data.artist.bio }}</mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-stroked-button (click)="dialogRef.close()">Close</button>
      </mat-dialog-actions>
    </div>`,
  styles: [`
    .dialog-container { background: #1a1a1a; color: #fff; padding: 24px; border-radius: 12px; max-width: 480px; }
    .dialog-header { display: flex; gap: 16px; align-items: center; margin-bottom: 16px; }
    .dialog-img { width: 70px; height: 70px; border-radius: 50%; object-fit: cover; border: 2px solid #E91E63; }
    .dialog-title { color: #fff; margin: 0; font-size: 22px; }
    .dialog-subtitle { color: #b3b3b3; font-size: 13px; margin: 4px 0 0; }
    .dialog-bio { color: #ccc; line-height: 1.7; font-size: 14px; padding: 0 !important; }
  `]
})
export class ArtistBioDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ArtistBioDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { artist: Artist }
  ) {}
}

// ---- Main Artist Detail Component ----
@Component({
  selector: 'app-artist-detail',
  standalone: true,
  imports: [
    CommonModule, AsyncPipe, UpperCasePipe,
    MatCardModule, MatButtonModule, MatIconModule, MatDialogModule,
    MatTooltipModule,
    NowPlayingDirective, AlbumHoverDirective, DurationFormatPipe
  ],
  templateUrl: './artist-detail.html',
  styleUrl: './artist-detail.css'
})
export class ArtistDetail implements OnDestroy {
  selectedArtist: Artist | null = null;
  private destroy$ = new Subject<void>();

  currentTrack$!: Observable<Song | null>;
  isPlaying$!: Observable<boolean>;

  artists: Artist[] = [
    {
      id: '1', name: 'Anirudh Ravichander',
      bio: 'Anirudh Ravichander is a Tamil film composer, singer, and musician. Known for his energetic beats and melodious tunes, he is one of the most sought-after composers in South Indian cinema. He debuted with 3 (2012) and has since composed chartbusters for blockbuster Tamil, Telugu and Hindi films.',
      imageUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80',
      topTracks: [
        { id: 'a1', title: 'Hukum', artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80', duration: '3:27', genre: Genre.Rock, audioUrl: 'https://cdn.pixabay.com/audio/2024/09/10/audio_6aeacef6e4.mp3' },
        { id: 'a2', title: 'Arabic Kuthu', artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=300&q=80', duration: '4:40', genre: Genre.Pop, audioUrl: 'https://cdn.pixabay.com/audio/2024/08/19/audio_61e1ad5a26.mp3' },
        { id: 'a3', title: 'Fear Song', artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1531928351158-2f736078e0a1?w=300&q=80', duration: '3:15', genre: Genre.Rock, audioUrl: 'https://cdn.pixabay.com/audio/2024/06/20/audio_79d0cfdc25.mp3' },
        { id: 'a4', title: 'Manasilaayo', artist: 'Anirudh Ravichander', coverUrl: 'https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=300&q=80', duration: '4:10', genre: Genre.Rock, audioUrl: 'https://cdn.pixabay.com/audio/2024/03/25/audio_bb2c3d4e5f.mp3' }
      ]
    },
    {
      id: '2', name: 'Arijit Singh',
      bio: 'Arijit Singh is an Indian playback singer and music composer renowned for his soulful, romantic songs. He has sung in multiple languages and won numerous awards for his extraordinary voice, emotional depth, and versatile range spanning classical, pop, and fusion genres.',
      imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80',
      topTracks: [
        { id: 'b1', title: 'Tum Hi Ho', artist: 'Arijit Singh', coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&q=80', duration: '4:22', genre: Genre.Romantic, audioUrl: 'https://cdn.pixabay.com/audio/2024/11/18/audio_97d37b2a9c.mp3' },
        { id: 'b2', title: 'Kesariya', artist: 'Arijit Singh', coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=300&q=80', duration: '4:35', genre: Genre.Romantic, audioUrl: 'https://cdn.pixabay.com/audio/2024/11/18/audio_97d37b2a9c.mp3' }
      ]
    },
    {
      id: '3', name: 'Sushin Shyam',
      bio: 'Sushin Shyam is a Malayalam film composer who rose to fame with critically acclaimed films. Known for his experimental, avant-garde approach to film music, he blends various genres to create unique soundscapes that complement cinematic storytelling.',
      imageUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=400&q=80',
      topTracks: [
        { id: 'c1', title: 'Beevi', artist: 'Sushin Shyam', coverUrl: 'https://images.unsplash.com/photo-1517230878791-4d28214057c2?w=300&q=80', duration: '3:52', genre: Genre.Pop, audioUrl: 'https://cdn.pixabay.com/audio/2024/01/08/audio_dd4e5f6a7b.mp3' },
        { id: 'c2', title: 'Illuminati', artist: 'Sushin Shyam', coverUrl: 'https://images.unsplash.com/photo-1471478331149-c72f17e33c73?w=300&q=80', duration: '3:45', genre: Genre.Rock, audioUrl: 'https://cdn.pixabay.com/audio/2023/12/05/audio_ee5f6a7b8c.mp3' }
      ]
    },
    {
      id: '4', name: 'Sanjith Hegde',
      bio: 'Sanjith Hegde is a popular Kannada and Hindi playback singer who gained fame through reality TV shows. His velvety voice is perfect for soulful melodies and romantic numbers, making him a household name in South India.',
      imageUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&q=80',
      topTracks: [
        { id: 'd1', title: 'Marali Manasaagide', artist: 'Sanjith Hegde', coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&q=80', duration: '4:11', genre: Genre.Romantic, audioUrl: 'https://cdn.pixabay.com/audio/2024/10/29/audio_6e2c7b5f5f.mp3' }
      ]
    },
    {
      id: '5', name: 'Armaan Malik',
      bio: 'Armaan Malik is an Indian singer who sings in Hindi, Telugu, Tamil, Kannada and Malayalam. He is known for his versatile voice range and youthful energy, appealing to a wide audience across the country.',
      imageUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400&q=80',
      topTracks: [
        { id: 'e1', title: 'Butta Bomma', artist: 'Armaan Malik', coverUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=300&q=80', duration: '3:17', genre: Genre.Pop, audioUrl: 'https://cdn.pixabay.com/audio/2024/05/08/audio_1b2a3c4d5e.mp3' }
      ]
    },
    {
      id: '6', name: 'Thaman S',
      bio: 'SS Thaman is a Telugu film composer known for his energetic background scores and chartbuster songs. He has composed music for over 100 films and is celebrated for his unique ability to blend Western and Indian classical music.',
      imageUrl: 'https://images.unsplash.com/photo-1446057032654-9d8885db76c6?w=400&q=80',
      topTracks: [
        { id: 'f1', title: 'Kurchi Madathapetti', artist: 'Thaman S', coverUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=300&q=80', duration: '3:35', genre: Genre.Pop, audioUrl: 'https://cdn.pixabay.com/audio/2024/04/11/audio_aa1b2c3d4e.mp3' }
      ]
    }
  ];

  constructor(public musicService: MusicService, private dialog: MatDialog) {
    this.currentTrack$ = this.musicService.currentTrack$;
    this.isPlaying$ = this.musicService.isPlaying$;
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  selectArtist(artist: Artist) {
    this.selectedArtist = this.selectedArtist?.id === artist.id ? null : artist;
  }

  openBioDialog(artist: Artist, event: Event) {
    event.stopPropagation();
    // MatDialog usage
    this.dialog.open(ArtistBioDialogComponent, {
      data: { artist },
      panelClass: 'dark-dialog',
      maxWidth: '520px',
      width: '90vw'
    });
  }

  playTrack(song: Song) {
    this.musicService.play(song, this.selectedArtist?.topTracks);
  }

  isCurrentSong(song: Song): boolean {
    return this.musicService.currentTrack?.id === song.id;
  }
}
