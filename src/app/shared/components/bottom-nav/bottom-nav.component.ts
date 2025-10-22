import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.css']
})
export class BottomNavComponent implements OnInit {

  activeRoute: string = 'dashboard';

  constructor(private router: Router) {}

  ngOnInit() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateActiveRoute(event.url);
      });
    this.updateActiveRoute(this.router.url);
  }

  updateActiveRoute(url: string) {
    if (url.includes('/app/dashboard')) {
      this.activeRoute = 'dashboard';
    } else if (url.includes('/app/courses')) {
      this.activeRoute = 'courses';
    } else if (url.includes('/app/quiz')) {
      this.activeRoute = 'quiz';
    } else if (url.includes('/app/progress')) {
      this.activeRoute = 'progress';
    } else if (url.includes('/app/profile')) {
      this.activeRoute = 'profile';
    } else {
      this.activeRoute = 'dashboard';
    }
  }
}
