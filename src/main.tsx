import { initRouter } from './router';

function bootstrap(): void {
  if (!window.location.hash) {
    window.location.hash = '#/home';
  }
  initRouter();
}

bootstrap();