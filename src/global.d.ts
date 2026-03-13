export {};

declare global {
  interface WindowEventMap {
    'boringgame:native-ready': Event;
    'boringgame:shake': Event;
  }
}
