import { AfterViewInit, Component, HostListener, computed, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

/* ===== แก้ตรงนี้ ===== */
const USERNAME = 'Paper';
const PASSWORD = '090824';   // อยู่ในโค้ดฝั่งเบราว์เซอร์ ใครเปิดดูซอร์สก็เห็น ใช้เป็นแค่ประตูน่ารัก ๆ
/** ใส่พาธรูปถาวรได้ 8 ช่อง เช่น 'photos/1.jpg' (เว้น '' = ให้เลือกรูปเองในหน้าเว็บ) */
const PHOTO_URLS: string[] = ['photos/1.JPG', 'photos/2.JPG', 'photos/3.JPG', 'photos/4.JPG', 'photos/5.JPG', 'photos/6.JPG', 'photos/7.JPG', 'photos/8.JPG', 'photos/9.JPG', 'photos/10.JPG', 'photos/11.JPG', 'photos/12.PNG', 'photos/13.PNG', 'photos/14.JPG', 'photos/15.JPG', 'photos/16.JPG', 'photos/17.PNG', 'photos/18.JPG', 'photos/19.JPG', 'photos/20.JPG', 'photos/21.JPEG', 'photos/22.JPEG', 'photos/23.JPG', 'photos/24.JPG'];
/** เพลงจาก YouTube: youtu.be/CViaEbGKVqw */
const YT_ID = 'CViaEbGKVqw';
const MUSIC_VOLUME =20;     // 0-100
/* ===================== */

/** ใน TS มีแค่ "ฟังก์ชันและสถานะ" ส่วนหน้าตาอยู่ใน app.component.html / .css ทั้งหมด */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements AfterViewInit {
  readonly me = 'ผม';
  readonly her = 'เธอ';
  readonly leafCount = 13;

  readonly turned = signal(0);
  readonly unlocked = signal(false);
  readonly locked = computed(() => this.turned() === 0 && !this.unlocked());
  readonly error = signal('');
  readonly shake = signal(false);
  readonly photos = signal<string[]>([...PHOTO_URLS]);
  readonly playing = signal(false);

  private player: any;
  private ready = false;
  private wantPlay = false;

  readonly drops = Array.from({ length: 9 }, (_, i) => ({
    left: 5 + i * 11 + Math.random() * 6,
    size: 14 + Math.random() * 18,
    dur: 14 + Math.random() * 12,
    delay: -Math.random() * 20,
  }));

  /** โหลดตัวเล่น YouTube ไว้ล่วงหน้า (ยังไม่เล่น) เพื่อให้พอกด Login แล้วเล่นได้ทันที */
  ngAfterViewInit() {
    const w = window as any;
    const create = () => {
      this.player = new w.YT.Player('yt-player', {
        width: '200',
        height: '200',
        videoId: YT_ID,
        playerVars: { playsinline: 1, controls: 0, rel: 0 },
        events: {
          onReady: () => {
            this.ready = true;
            if (this.wantPlay) this.startMusic();
          },
          onStateChange: (e: any) => {
            if (e.data === w.YT.PlayerState.ENDED) {   // เล่นวนซ้ำ
              this.player.seekTo(0);
              this.player.playVideo();
            }
            this.playing.set(e.data === w.YT.PlayerState.PLAYING);
          },
          onError: () => this.playing.set(false),
        },
      });
    };
    if (w.YT?.Player) {
      create();
    } else {
      w.onYouTubeIframeAPIReady = create;
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    }
  }

  login(e: Event, user: string, pass: string) {
    e.preventDefault();
    if (user.trim() === USERNAME && pass === PASSWORD) {
      this.error.set('');
      this.unlocked.set(true);
      this.startMusic();
      this.next();
    } else {
      this.error.set('username หรือ password ไม่ถูกต้อง');
      this.shake.set(true);
    }
  }

  private startMusic() {
    this.wantPlay = true;
    if (!this.ready) return;
    this.player.setVolume(0);
    this.player.playVideo();
    let v = 0;                                          // ค่อย ๆ ดังขึ้น
    const fade = setInterval(() => {
      v = Math.min(v + 5, MUSIC_VOLUME);
      this.player.setVolume(v);
      if (v >= MUSIC_VOLUME) clearInterval(fade);
    }, 150);
  }

  toggleMusic() {
    if (!this.ready) return;
    if (this.playing()) this.player.pauseVideo();
    else this.player.playVideo();
  }

  onFile(e: Event, slot: number) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    this.photos.update(list => list.map((p, i) => (i === slot ? url : p)));
  }

  next() {
    if (this.locked()) return;
    this.turned.update(n => Math.min(n + 1, this.leafCount));
  }

  prev() {
    this.turned.update(n => Math.max(n - 1, 0));
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent) {
    if ((e.target as HTMLElement).matches?.('input')) return;
    if (e.key === 'ArrowRight') this.next();
    if (e.key === 'ArrowLeft') this.prev();
  }
}