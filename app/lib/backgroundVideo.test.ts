import assert from 'node:assert/strict';
import {test} from 'node:test';
import {attachBackgroundVideo, type BackgroundPlaybackState} from './backgroundVideo.ts';

class FakeVideo extends EventTarget {
  currentTime = 0;
  paused = true;
  muted = false;
  readyState = 2;
  plays = 0;
  pauses = 0;
  rejectPlayback = false;
  play() {
    this.plays++;
    if (this.rejectPlayback) return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
    this.paused = false;
    return Promise.resolve();
  }
  pause() { this.pauses++; this.paused = true; }
  element() { return this as unknown as HTMLVideoElement; }
}

void test('reveals playback that began before hydration without a new playing event', (t) => {
  t.mock.timers.enable({apis: ['setInterval', 'Date']});
  const video = new FakeVideo();
  video.paused = false;
  video.currentTime = 2;
  const states: BackgroundPlaybackState[] = [];
  const controller = attachBackgroundVideo(video.element(), state => states.push(state));
  controller.setActive(true);
  video.currentTime = 2.25;
  t.mock.timers.tick(250);
  assert.deepEqual(states, ['playing']);
  controller.dispose();
});

void test('falls back on a cold-load stall even when paused is false, then recovers on progress', (t) => {
  t.mock.timers.enable({apis: ['setInterval', 'Date']});
  const video = new FakeVideo();
  const states: BackgroundPlaybackState[] = [];
  video.play = () => {
    video.plays++;
    video.paused = false;
    return new Promise<void>(() => { /* Simulate a browser play promise that never settles. */ });
  };
  const controller = attachBackgroundVideo(video.element(), state => states.push(state));
  controller.setActive(true);
  assert.equal(video.paused, false);
  t.mock.timers.tick(1250);
  assert.deepEqual(states, ['fallback']);
  t.mock.timers.tick(1500);
  assert.ok(video.plays >= 2, 'restarts a stalled play attempt without a page reload');
  video.currentTime = .5;
  video.dispatchEvent(new Event('timeupdate'));
  assert.deepEqual(states, ['fallback', 'playing']);
  controller.dispose();
});

void test('uses animation when autoplay is denied and resumes after playback becomes available', async (t) => {
  t.mock.timers.enable({apis: ['setInterval', 'Date']});
  const video = new FakeVideo();
  video.rejectPlayback = true;
  const states: BackgroundPlaybackState[] = [];
  const controller = attachBackgroundVideo(video.element(), state => states.push(state));
  controller.setActive(true);
  await Promise.resolve();
  assert.deepEqual(states, ['fallback']);
  video.rejectPlayback = false;
  t.mock.timers.tick(1000);
  video.currentTime = .25;
  video.dispatchEvent(new Event('timeupdate'));
  assert.equal(states.at(-1), 'playing');
  controller.dispose();
});

void test('stops retrying offscreen and releases timers and events on cleanup', (t) => {
  t.mock.timers.enable({apis: ['setInterval', 'Date']});
  const video = new FakeVideo();
  const states: BackgroundPlaybackState[] = [];
  const controller = attachBackgroundVideo(video.element(), state => states.push(state));
  controller.setActive(true);
  controller.setActive(false);
  const plays = video.plays;
  t.mock.timers.tick(10000);
  assert.equal(video.plays, plays);
  assert.deepEqual(states, []);
  controller.dispose();
  video.dispatchEvent(new Event('canplay'));
  controller.retry();
  assert.equal(video.plays, plays);
});

void test('a cancelled setup does not prevent a fresh setup from starting the video', (t) => {
  t.mock.timers.enable({apis: ['setInterval', 'Date']});
  const video = new FakeVideo();
  const first = attachBackgroundVideo(video.element(), () => {});
  first.setActive(true);
  first.dispose();
  const states: BackgroundPlaybackState[] = [];
  const second = attachBackgroundVideo(video.element(), state => states.push(state));
  second.setActive(true);
  video.currentTime = .5;
  t.mock.timers.tick(250);
  assert.equal(states.at(-1), 'playing');
  second.dispose();
});
