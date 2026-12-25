/**
 * 🎀 PERSONALIZE YOUR BIRTHDAY GIFT GAME HERE 🎀
 *
 * Edit anything inside `window.BIRTHDAY_CONFIG` below — no coding needed!
 * - Replace `friendName` and `senderName`
 * - Swap the 4 `matchGame.photos` entries with your friend's real photos
 *   (put photos in `assets/photos/` and change `src` to e.g. `"assets/photos/1.jpg"`)
 * - Optionally add real `.mp3` files (`audioSrc`) or Spotify links (`spotifyUrl`)
 *   to any track in `songs.tracks` — or leave `audioSrc: ""` to use the built-in
 *   music-box melodies!
 *
 * You can use `{friendName}` and `{senderName}` inside text fields and they will
 * automatically be filled in.
 */
window.BIRTHDAY_CONFIG = {
  friendName: "Bestie",
  senderName: "Your Friend",
  ageBadge: "Birthday Edition",
  pageTitle: "Happy Birthday ♡ A Little Gift For You",

  // Screen 0: Welcome / Start Gate
  intro: {
    windowTitle: "Surprise.exe ♡",
    eyebrow: "special birthday delivery",
    heading: "Psst... I made you a little game!",
    subheading: "Match the cards, unwrap your gifts, and blow out your birthday candles ♡",
    buttonText: "Start the Game ♡",
  },

  // Screen 1: Perfect Match mini-game
  matchGame: {
    windowTitle: "Perfect Match ♡",
    promptTop: "Find the matching pictures of",
    promptBadge: "my favorite birthday star ♡",
    hint: "Tap two cards to find a matching pair ✨",
    verifyText: "Verify & Open Gifts ♡",
    replayText: "Play again ♡",
    winBadge: "ALL MATCHED ♡",
    winTitle: "Bestie icon: 100% verified ♡",
    winMessage:
      "Every single card reminded me of how lucky I am to have a friend like you. Here's to another year of chaos, late-night laughs, and our favorite memories!",
    backLabels: [
      "flip me",
      "look closer",
      "take a peek",
      "your turn",
      "one more",
      "found one?",
      "mystery",
      "tap me!",
    ],
    // Replace `src` with your friend's real photos anytime!
    photos: [
      { src: "assets/card-1.png", caption: "Coffee dates" },
      { src: "assets/card-2.svg", caption: "Sweet moments" },
      { src: "assets/card-3.svg", caption: "Chaotic selfies" },
      { src: "assets/card-4.svg", caption: "Golden evenings" },
    ],
  },

  // Screen 2: Gift Hub
  hub: {
    windowTitle: "Birthday Gifts ♡",
    heading: "I made you 3 little surprises ♡",
    subheading: "Pick a gift to unwrap — finish them all for a birthday wish!",
    gifts: [
      {
        id: "song",
        title: "Our Song ♫",
        subtitle: "Spin the vinyl",
        img: "assets/record-player.svg",
        tint: "pink",
      },
      {
        id: "letter",
        title: "My Letter ♡",
        subtitle: "From the heart",
        img: "assets/love-letter.png",
        tint: "cream",
      },
      {
        id: "flowers",
        title: "Flowers ♡",
        subtitle: "Bloom a wish",
        img: "assets/tulip-bouquet.svg",
        tint: "sage",
      },
    ],
    bonusLockedText: "Unwrap all 3 gifts to unlock your birthday cake 🎂",
    bonusUnlockedTitle: "Bonus Surprise Unlocked!",
    bonusButton: "Make a Wish 🎂",
  },

  // Screen 3: Music / Spinning Vinyl Player
  // Built-in melodies: "birthday", "daydream", "bestie"
  // To play your own song file, drop an MP3 into `assets/` and set `audioSrc: "assets/song.mp3"`.
  songs: {
    heading: "A Song Just For You",
    subheading: "Songs that somehow sound like our friendship",
    tracks: [
      {
        title: "Birthday Music Box",
        artist: "Made for {friendName}",
        melody: "birthday",
        audioSrc: "",
        coverSrc: "assets/card-1.png",
        spotifyUrl: "",
        note: "Press play to spin the vinyl & hear a sweet birthday chime ♪",
      },
      {
        title: "Pastel Daydream",
        artist: "Iced Coffee Hours",
        melody: "daydream",
        audioSrc: "",
        coverSrc: "assets/card-2.svg",
        spotifyUrl: "",
        note: "For slow mornings, silly playlists, and sunny walks",
      },
      {
        title: "Golden Hour Bestie",
        artist: "Late Night Drives",
        melody: "bestie",
        audioSrc: "",
        coverSrc: "assets/card-4.svg",
        spotifyUrl: "",
        note: "Windows down, laughing way too hard to hit the high notes",
      },
    ],
  },

  // Screen 4: Heartfelt Friendship Letter
  letter: {
    heading: "A Letter From My Heart",
    salutation: "Dear {friendName},",
    paragraphs: [
      "Happy birthday to one of the brightest, funniest, and kindest humans I know! I genuinely don't know what I'd do without our random conversations, shared laughs, and the way you turn ordinary days into core memories.",
      "Thank you for always showing up, for listening whenever I ramble, for matching my energy on our unhinged jokes, and for being effortlessly, wonderfully you. You deserve a year full of soft mornings, exciting adventures, and everything you've been wishing for.",
      "I hope this little digital gift made you smile today — consider this my official promise that we have so many more coffee runs, celebrations, and good stories waiting for us this year!",
    ],
    signOff: "Besties forever,",
    signature: "{senderName} ♡",
  },

  // Screen 5: Interactive Tulip Bouquet of Wishes
  flowers: {
    windowTitle: "Flowers For You ♡",
    heading: "A bouquet of birthday wishes",
    subheading: "Tap each tulip bud to bloom a wish just for you!",
    tagText: "For {friendName} ♡",
    wishes: [
      { label: "Wish 1", text: "Endless iced coffees & bakery treats whenever you crave them." },
      { label: "Wish 2", text: "At least one spontaneous adventure that becomes our favorite story." },
      { label: "Wish 3", text: "Zero bad hair days, all green lights, and genuinely good sleep." },
      { label: "Wish 4", text: "Discovering a new favorite song that gives you instant goosebumps." },
      { label: "Wish 5", text: "A camera roll full of candid laughs and dreamy golden sunsets." },
      { label: "Wish 6", text: "Being surrounded by people who cheer for you as loudly as you deserve." },
    ],
  },

  // Screen 6: Make a Wish Birthday Cake Finale
  cake: {
    windowTitle: "Make a Wish ♡",
    heading: "Close your eyes & make a wish, {friendName}!",
    subheading: "Tap each candle (or hit the button) to blow them out",
    candleCount: 5,
    buttonText: "Blow Out Candles",
    celebrateTitle: "Happy Birthday, {friendName}!",
    celebrateMessage:
      "Wish sealed in sparkles & confetti. May this be your happiest, sweetest chapter yet!",
    keepsakeFooter: "Made with love by {senderName} ♡",
  },
};
