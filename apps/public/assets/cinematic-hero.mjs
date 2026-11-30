import { mountCinematicPlayback } from './cinematic-playback.mjs';

const preview = document.querySelector('#company-preview');
const toggle = document.querySelector('[data-cinematic-toggle="company-preview"]');

if (preview && toggle) {
  mountCinematicPlayback([preview]);
  toggle.hidden = false;
}
