import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SongPlayerComponent } from './components/song-player/song-player';
import { NavbarComponent } from './components/navbar/navbar';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SongPlayerComponent, NavbarComponent, MatSnackBarModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = 'music-streaming-app';
}
