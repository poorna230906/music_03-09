import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/song-list/song-list').then(m => m.SongListComponent)
  },
  {
    path: 'artists',
    loadComponent: () =>
      import('./components/artist-detail/artist-detail').then(m => m.ArtistDetail)
  },
  {
    path: 'playlists',
    loadComponent: () =>
      import('./components/playlist-manager/playlist-manager').then(m => m.PlaylistManager)
  },
  {
    path: 'now-playing',
    loadComponent: () =>
      import('./components/song-player/song-player').then(m => m.SongPlayerComponent)
  },
  { path: '**', redirectTo: '' }
];
