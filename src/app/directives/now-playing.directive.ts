import { Directive, ElementRef, Input, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';

// Custom Directive 1: Highlights the currently playing song element
@Directive({
  selector: '[appNowPlaying]',
  standalone: true
})
export class NowPlayingDirective implements OnChanges {
  @Input('appNowPlaying') isPlaying: boolean = false;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isPlaying']) {
      if (this.isPlaying) {
        this.renderer.addClass(this.el.nativeElement, 'now-playing-highlight');
        this.renderer.setStyle(this.el.nativeElement, 'border-color', '#E91E63');
        this.renderer.setStyle(this.el.nativeElement, 'box-shadow', '0 0 18px rgba(233,30,99,0.35)');
      } else {
        this.renderer.removeClass(this.el.nativeElement, 'now-playing-highlight');
        this.renderer.removeStyle(this.el.nativeElement, 'border-color');
        this.renderer.removeStyle(this.el.nativeElement, 'box-shadow');
      }
    }
  }
}
