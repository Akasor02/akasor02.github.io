/* ------------------------------------------------------------------
   A Little Flower For You — everything you may want to change.
   Edit the text between the quotes, save, refresh. That's it.
   Thai text works everywhere (fonts are already loaded for it).
------------------------------------------------------------------- */
window.GIFT = {
  // Background music. It starts when the envelope is tapped. Set music: null to turn it off.
  //   file:      an audio file in the "music" folder (no ads) — used first if set
  //   youtubeId: a YouTube video instead (the part after "watch?v=")
  music: {
    // file: "music/earned-it.mp3",
    youtubeId: "NdDeWJRWsqY",   // Earned It (Fifty Shades Of Grey) · The Weeknd — label-provided audio
    start: 0,                   // seconds to start from (0 = beginning)
    label: "เพลงให้หมูเดีย ♪"
  },

  // Who it's for — shows on the envelope and the note.
  // Leave as "you" or put their name / nickname.
  to: "หมูเดีย",

  // How you sign the note.
  from: "เราเอง",

  // Postmark date on the envelope.
  postmark: "07 · 12 · 26",

  // Your photos. Swap a file in /images (same name) or change the path.
  photos: {
    main:  { src: "images/flower-closeup.jpg", alt: "ดอกพยับหมอกสีฟ้าอ่อนท่ามกลางใบไม้เขียว ถ่ายใกล้ ๆ" },
    second:{ src: "images/flower-bush.jpg",    alt: "พุ่มพยับหมอกทั้งพุ่ม ออกดอกสีฟ้าอ่อนเต็มไปหมด" },
    stamp: { src: "images/flower-stamp.jpg",   alt: "" },
    lake:  { src: "images/lake.jpg",           alt: "แสงแดดระยิบระยับบนผิวน้ำ มีเรือหงส์อยู่ไกล ๆ" }
  },

  // Tip: Thai has no spaces between words, so put \n where you want a line to break.

  // Envelope, card and gift box lines.
  introLine: "หมูเดียเรามีเซอร์ไพรส์\nอารายห้ายดูวว",
  cardLine: "มีเซอร์ไพรส์ลองเปิดดูวว",
  giftLine: "ระวังโดน jumpscare นะะะ",

  // Label next to the photos.
  flowerName: "Plumbago auriculata",
  flowerNameLocal: "ดอกพยับหมอก",
  flowerNote: "ถ้ามาดูของจริง\nจะเห็นสีชัดดกว่านี้้้",

  // Section 2 line.
  flowerLine: "เห็นหมูเดียชอบสีฟ้าอ่อน\nเราเลยไปหาดอกไม้\nสีฟ้าอ่อนมาให้้้",

  // The little note. One string = one line. Add or remove lines freely.
  note: [
    "นี้คืออเซอร์ไพรส์",
    "ที่เราตั้งจายยทำเองง",
    "ถึงจะมีให้ AI ช่วยบ้างก็เถอะ555",
    "แต่เราตั้งใจทำให้หมูเดียยน้าาา",
    "หวังว่าหมูเดียจะชอบนะะ"
  ],

  // Closing.
  closing: "ขอให้วันนี้ของหมูเดีย\nน่ารักเหมือนดอกไม้พวกนี้นะ",
  signoff: "ให้หมูเดีย <3"
};
