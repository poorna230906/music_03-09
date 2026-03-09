import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, UpperCasePipe, SlicePipe, AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Song, Genre } from '../../models/music.model';
import { MusicService } from '../../services/music';
import { GenreFilterPipe } from '../../pipes/genre-filter.pipe';
import { DurationFormatPipe } from '../../pipes/duration-format.pipe';
import { NowPlayingDirective } from '../../directives/now-playing.directive';
import { AlbumHoverDirective } from '../../directives/album-hover.directive';

@Component({
  selector: 'app-song-list',
  standalone: true,
  imports: [
    CommonModule, FormsModule, UpperCasePipe, SlicePipe, AsyncPipe,
    MatCardModule, MatButtonModule, MatIconModule, MatTabsModule,
    MatInputModule, MatFormFieldModule, MatTooltipModule, MatProgressSpinnerModule,
    GenreFilterPipe, DurationFormatPipe,
    NowPlayingDirective, AlbumHoverDirective
  ],
  templateUrl: './song-list.html',
  styleUrl: './song-list.css'
})
export class SongListComponent implements OnInit, OnDestroy {
  songs: Song[] = [];
  isLoading = true;
  searchTerm = '';
  selectedGenre = 'All';
  genres = ['All', ...Object.values(Genre)];

  isPlaying$!: any;

  private destroy$ = new Subject<void>();

  constructor(public musicService: MusicService) {
    this.isPlaying$ = this.musicService.isPlaying$;
  }

  ngOnInit() {
    // HttpClient fetch — falls back to inline data on failure
    this.musicService.fetchSongs().pipe(takeUntil(this.destroy$)).subscribe({
      next: (songs) => { this.songs = songs; this.isLoading = false; },
      error: () => { this.songs = this.getFallback(); this.isLoading = false; }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  playSong(song: Song) {
    const pipe = new GenreFilterPipe();
    const list = pipe.transform(this.songs, this.selectedGenre, this.searchTerm);
    this.musicService.play(song, list);
  }

  isCurrentSong(song: Song): boolean {
    return this.musicService.currentTrack?.id === song.id;
  }

  private getFallback(): Song[] {
    return [
      { id:'1',  title:'Tum Hi Ho', artist:'Arijit Singh', coverUrl:'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&q=80', duration:'4:22', genre:Genre.Romantic, audioUrl:'https://cdn.pixabay.com/audio/2024/11/18/audio_97d37b2a9c.mp3' },
      { id:'2',  title:'Hukum', artist:'Anirudh Ravichander', coverUrl:'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80', duration:'3:27', genre:Genre.Rock, audioUrl:'https://cdn.pixabay.com/audio/2024/09/10/audio_6aeacef6e4.mp3' },
      { id:'3',  title:'Marali Manasaagide', artist:'Sanjith Hegde', coverUrl:'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80', duration:'4:11', genre:Genre.Romantic, audioUrl:'https://cdn.pixabay.com/audio/2024/10/29/audio_6e2c7b5f5f.mp3' }
    ];
  }
}