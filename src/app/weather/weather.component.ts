import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';

interface IWeather {
  temperature: number;
  sky: 'thunder' | 'sleet' | 'snow' | 'rain' | 'fog' | 'partlycloudy' | 'cloudy' | 'clear';
  night: boolean;
}

const ICONS = {
  thunder: 'fa-bolt', sleet: 'fa-asterisk', snow: 'fa-asterisk', rain: 'fa-umbrella',
  fog: 'fa-align-justify', partlycloudy: 'fa-cloud', cloudy: 'fa-cloud', clear: 'fa-sun-o'
};

@Component({
  selector: 'app-weather',
  templateUrl: './weather.component.html',
  styleUrls: ['./weather.component.scss']
})
export class WeatherComponent implements OnInit {
  public weather: IWeather;
  public icon: string;

  constructor(private http: HttpClient) { }

  ngOnInit() {
    this.http.get<IWeather>('assets/weather.php').subscribe(weather => {
      this.weather = weather;
      this.icon = weather.sky === 'clear' && weather.night ? 'fa-moon-o' : ICONS[weather.sky];
    }, () => { /* no weather, no line: the page works without it */ });
  }
}
