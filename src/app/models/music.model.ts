// 1. Enums: Restricting data to specific categories
export enum Genre {
  Pop = 'Pop',
  Rock = 'Rock',
  Jazz = 'Jazz',
  Classical = 'Classical',
  Romantic = 'Romantic',
  Melody = 'Melody'
}

// 2. Base Class: Using Access Modifiers (public)
export class Media {
  constructor(
    public id: string,
    public title: string,
    public coverUrl: string
  ) {}
}

// 3. Inheritance: Song "extends" Media
export interface Song extends Media {
  artist: string;
  duration: string;
  genre: Genre;
  audioUrl: string;
}

// 4. Additional Interfaces for clean data structure
export interface Artist {
  id: string;
  name: string;
  bio: string;
  imageUrl: string;
  topTracks: Song[];
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  songs: Song[];
}
