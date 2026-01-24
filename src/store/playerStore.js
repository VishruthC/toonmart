import { create } from 'zustand';

export const usePlayerStore = create((set) => ({
  currentSong: null,
  isPlaying: false,
  queue: [],
  
  playSong: (song) => set({ currentSong: song, isPlaying: true }),
  pauseSong: () => set({ isPlaying: false }),
  setQueue: (songs) => set({ queue: songs }),
}));