import { httpResource } from '@angular/common/http';
import { Component, computed } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

interface IWeather {
  temperature: number;
  sky: 'thunder' | 'sleet' | 'snow' | 'rain' | 'fog' | 'partlycloudy' | 'cloudy' | 'clear';
  night: boolean;
}

const ICONS = {
  thunder: 'fa-bolt', sleet: 'fa-tint', snow: 'fa-snowflake-o', rain: 'fa-umbrella',
  fog: 'fa-align-justify', partlycloudy: 'fa-cloud', cloudy: 'fa-cloud', clear: 'fa-sun-o'
};

@Component({
  selector: 'app-weather',
  imports: [TranslatePipe],
  templateUrl: './weather.component.html',
  styleUrls: ['./weather.component.scss']
})
export class WeatherComponent {
  // No weather, no line: the page works without it.
  private readonly response = httpResource<IWeather>(() => 'assets/weather.php');
  protected readonly weather = computed(() => {
    const weather = this.response.hasValue() ? this.response.value() : undefined;
    return weather && weather.sky in ICONS ? weather : undefined;
  });
  protected readonly icon = computed(() => {
    const weather = this.weather()!;
    return weather.sky === 'clear' && weather.night ? 'fa-moon-o' : ICONS[weather.sky];
  });
}
