import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { NavigationStart, Router } from '@angular/router';

import { AppService, IMessage } from './app.service';

@Component({
  selector: 'app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent implements OnInit {
  public status: 'sending' | 'sent' | 'failed';
  public editLink = false;
  public shalterLink = false;

  message: IMessage = {};

  constructor(private appService: AppService, private router: Router) { }

  // 15 December to 14 January. Getters, because the counter display stays open for days.
  get festive(): boolean {
    const date = new Date();
    return (date.getMonth() === 11 && date.getDate() >= 15) || (date.getMonth() === 0 && date.getDate() <= 14);
  }

  get afternoon(): boolean {
    return new Date().getHours() >= 13;
  }

  private subscribeRouterChanges() {
    this.router.events.subscribe((val: NavigationStart) => {
      if (val.url) {
        this.editLink = val.url.includes('update');
        this.shalterLink = val.url.includes('shalter');
      }
    });
  }

  sendEmail(form: NgForm) {
    this.status = 'sending';
    this.appService.sendEmail(this.message).subscribe(() => {
      this.status = 'sent';
      form.resetForm();
    }, () => this.status = 'failed');
  }

  ngOnInit() {
    this.subscribeRouterChanges();
  }
}
