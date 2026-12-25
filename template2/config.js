/**
 * 🎁 PERSONALIZE YOUR INTERACTIVE GIFT SITE HERE 🎁
 *
 * Edit anything inside `window.GIFT_CONFIG` below — no coding needed!
 * - Swap `headlineLine1` / `headlineLine2` (e.g. "Happy" / "Birthday" or "Merry" / "Christmas")
 * - Drop your real photos into `assets/photos/` and update `coverPhoto` and `memories.photos`
 * - Add real MP3 paths (`audioSrc`) or YouTube embed links (`youtubeUrl`) to `song.tracks`,
 *   or leave them empty to play the built-in music-box melodies!
 */
window.GIFT_CONFIG = {
  friendName: "Bestie",
  senderName: "Your Friend",
  pageTitle: "A Special Gift For You ♡",

  // Screen 0: Cover / Hero
  cover: {
    headlineLine1: "Happy",
    headlineLine2: "Birthday",
    photoSrc: "assets/cover-photo.svg", // Replace with e.g. "assets/photos/friend.jpg"
    ctaHint: "click this",
  },

  // Screen 1 & 2: Accept Gift + Playful "NO" Gag
  accept: {
    heading: "PLS ACCEPT THE GIFT",
    yesLabel: "YES",
    noLabel: "NO",
    gagHeading: "HOW DARE YOU!",
    tryAgainLabel: "TRY AGAIN",
  },

  // Screen 3: 3-Gift Hub
  hub: {
    archedHeading: "Each gift has something for you..",
    footerText: "CLICK ON THE GIFTS",
    gifts: [
      { id: "memories", label: "Memories" },
      { id: "song",     label: "Our Song" },
      { id: "letter",   label: "My Letter" },
    ],
  },

  // Screen 4: Gift 1 — 4-Photo Collage Grid (Candy Stripes)
  memories: {
    accentLetter: "Memories",
    photos: [
      { src: "assets/photo-1.svg", caption: "Wishes floating into the sky ✨" },
      { src: "assets/photo-2.svg", caption: "Our favorite cozy coffee talks ☕" },
      { src: "assets/photo-3.svg", caption: "Sparklers & late-night laughs" },
      { src: "assets/photo-4.svg", caption: "Sunny picnics & birthday cake" },
    ],
  },

  // Screen 5: Gift 2 — Song Player + Spinning Vinyl
  // Built-in melodies: "birthday", "warm", "cheer"
  song: {
    tracks: [
      {
        title: "Happy Birthday Music Box",
        artist: "Made just for {friendName}",
        coverSrc: "assets/photo-1.svg",
        melody: "birthday",
        audioSrc: "",    // Optional: "assets/our-song.mp3"
        youtubeUrl: "",  // Optional: "https://www.youtube.com/watch?v=..."
      },
      {
        title: "Golden Glow Melody",
        artist: "Bestie Mixtape",
        coverSrc: "assets/photo-2.svg",
        melody: "warm",
        audioSrc: "",
        youtubeUrl: "",
      },
      {
        title: "Sparkler Night Chime",
        artist: "Celebration Side B",
        coverSrc: "assets/photo-3.svg",
        melody: "cheer",
        audioSrc: "",
        youtubeUrl: "",
      },
    ],
  },

  // Screen 6a: Gift 3a — Open Envelope Heart-Seal Letter
  letter: {
    paragraphs: [
      "And if there's one thing I could wrap up and hand to you today, it would be a little reminder that you deserve all the beautiful things life has to offer.",
      "Have the loveliest, brightest birthday ever!",
    ],
    signOff: "With love,",
    signature: "{senderName} ♡",
  },

  // Screen 6b: Gift 3b — Ribbon Stationery Note Card
  note: {
    title: "Happy Birthday",
    salutation: "Dear {friendName},",
    paragraphs: [
      "Happy Birthday! ♡",
      "I hope this little corner of the internet makes your day feel extra cozy, joyful, and special.",
      "Thank you for every laugh, every late-night chat, and every core memory we've made together!",
    ],
    footer: "Always cheering for you — {senderName}",
  },

  // Screen 7: Knit-Pattern Celebration Banner Finale
  finale: {
    scriptLine: "happiest ever",
    subLine: "Happy Birthday, {friendName}! Hope this year brings you endless magic ♡",
    replayLabel: "Replay Gift ↺",
  },
};
