import { Pipe, PipeTransform } from '@angular/core';
import { Song } from '../models/music.model';

// Custom Pipe 1: Filter songs by genre, artist, or title
@Pipe({
  name: 'genreFilter',
  standalone: true,
  pure: true
})
export class GenreFilterPipe implements PipeTransform {
  transform(songs: Song[], genre: string, searchTerm: string = ''): Song[] {
    if (!songs) return [];

    let result = genre && genre !== 'All'
      ? songs.filter(s => s.genre === genre)
      : [...songs];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(s =>
        s.title.toLowerCase().includes(term) ||
        s.artist.toLowerCase().includes(term)
      );
    }

    return result;
  }
}
