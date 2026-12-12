// Upload rules for common Indian exam and recruitment portals.
// Checked in December 2026 against each body's latest published notice and widely used exam guides.
// Notices change every cycle, so the app always tells people to confirm against the official notice.
// Sizes are in KB where 1 KB = 1000 bytes, which stays within limits whichever definition a portal uses.
//
// kind: photo | signature | thumb | declaration | doc | note
// w, h: output pixels. min, max: file size in KB. file: suggested file name (no extension).
// stamp: true when the photo must show the candidate's name and the date it was taken.

export const CHECKED = 'December 2026';

export const EXAMS = [
  {
    id: 'ssc', name: 'SSC', full: 'Staff Selection Commission: CGL, CHSL, MTS, GD, CPO', site: 'ssc.gov.in',
    items: [
      { kind: 'note', label: 'Photograph', note: 'Captured live on the SSC portal with your webcam or phone camera. You do not upload a photo file.' },
      { kind: 'signature', label: 'Signature', w: 236, h: 79, min: 10, max: 20, file: 'signature', note: 'Black ink on white paper, about 6.0 × 2.0 cm. Not in capital letters.' },
    ],
  },
  {
    id: 'ibps', name: 'IBPS / SBI', full: 'Bank exams: IBPS PO, Clerk, RRB and SBI', site: 'ibps.in',
    items: [
      { kind: 'photo', label: 'Photograph', w: 200, h: 230, min: 20, max: 50, file: 'photo', note: 'Recent colour photo on a light background.' },
      { kind: 'signature', label: 'Signature', w: 140, h: 60, min: 10, max: 20, file: 'signature', note: 'Black ink on white paper. Not in capital letters.' },
      { kind: 'thumb', label: 'Left thumb impression', w: 240, h: 240, min: 20, max: 50, file: 'thumb', note: 'Black or blue ink on white paper.' },
      { kind: 'declaration', label: 'Handwritten declaration', w: 800, h: 400, min: 50, max: 100, file: 'declaration', note: 'Black ink, in English, not in capital letters. Text is given in the notice.' },
    ],
  },
  {
    id: 'neet', name: 'NEET UG', full: 'National Eligibility cum Entrance Test (NTA)', site: 'neet.nta.nic.in',
    items: [
      { kind: 'photo', label: 'Passport-size photograph', w: 413, h: 531, min: 10, max: 200, file: 'photograph', note: 'White background, face covering about 80% with both ears visible.' },
      { kind: 'photo', label: 'Postcard-size photograph (4 × 6 in)', w: 600, h: 900, min: 10, max: 200, file: 'postcard-photo', note: 'Same photo as the passport-size one, on a white background.' },
      { kind: 'signature', label: 'Signature', w: 413, h: 177, min: 10, max: 30, file: 'signature', note: 'Black ink on white paper. Not in capital letters.' },
      { kind: 'thumb', label: 'Thumb impressions', w: 600, h: 420, min: 10, max: 200, file: 'thumb-impression', note: 'Blue ink on white paper. Check the notice for which fingers to include.' },
      { kind: 'doc', label: 'Certificates (category, PwBD and others)', min: 50, max: 300, file: 'certificate', note: 'PDF. Only the certificates that apply to you.' },
    ],
  },
  {
    id: 'jee', name: 'JEE Main', full: 'Joint Entrance Examination Main (NTA)', site: 'jeemain.nta.nic.in',
    items: [
      { kind: 'note', label: 'Live photograph', note: 'Also captured live during the application.' },
      { kind: 'photo', label: 'Photograph', w: 413, h: 531, min: 10, max: 200, file: 'Photograph', note: 'Recent colour photo, white background, face about 80% with ears visible.' },
      { kind: 'signature', label: 'Signature', w: 413, h: 177, min: 10, max: 100, file: 'Signature', note: 'Clear signature on white paper.' },
      { kind: 'doc', label: 'Class 10 certificate or marksheet', min: 50, max: 300, file: 'class10-certificate', note: 'PDF.' },
    ],
  },
  {
    id: 'upsc', name: 'UPSC', full: 'Union Public Service Commission: CSE and other exams', site: 'upsconline.nic.in',
    items: [
      { kind: 'note', label: 'Live photograph', note: 'A live photo is also captured during the application.' },
      { kind: 'photo', label: 'Photograph', w: 350, h: 450, min: 20, max: 200, file: 'photo', stamp: true, note: 'Your name and the date the photo was taken must be printed at the bottom. Face about 3/4 of the photo.' },
      { kind: 'signature', label: 'Signature (three times on one sheet)', w: 350, h: 500, min: 20, max: 100, file: 'signature', note: 'Sign three times, one below the other, on one white sheet. Black ink.' },
    ],
  },
  {
    id: 'gate', name: 'GATE', full: 'Graduate Aptitude Test in Engineering', site: 'the GATE site for your year',
    items: [
      { kind: 'photo', label: 'Photograph', w: 480, h: 640, min: 50, max: 200, file: 'photo', note: 'At least 240 × 320 pixels, white or very light background.' },
      { kind: 'signature', label: 'Signature', w: 560, h: 160, min: 50, max: 150, file: 'signature', note: 'Between 280 × 80 and 560 × 160 pixels.' },
    ],
  },
  {
    id: 'tgpsc', name: 'TGPSC OTR', full: 'Telangana Public Service Commission, One Time Registration', site: 'tgpsc.gov.in',
    items: [
      { kind: 'photo', label: 'Photograph', w: 276, h: 354, min: 4, max: 50, file: 'photo', stamp: true, note: 'Recent colour photo, no cap or goggles. Name and date under the photo, as in the sample.' },
      { kind: 'signature', label: 'Signature', w: 276, h: 118, min: 1, max: 30, file: 'signature', note: '3.5 × 1.5 cm.' },
    ],
  },
  {
    id: 'appsc', name: 'APPSC OTPR', full: 'Andhra Pradesh Public Service Commission, One Time Profile Registration', site: 'psc.ap.gov.in',
    items: [
      { kind: 'photo', label: 'Photograph', w: 276, h: 354, min: 4, max: 49, file: 'photo', stamp: true, note: 'Your name and the date the photo was taken must be printed on the photo. No cap or goggles.' },
      { kind: 'signature', label: 'Signature', w: 276, h: 118, min: 1, max: 29, file: 'signature', note: 'Black ink on white paper, 3.5 × 1.5 cm.' },
    ],
  },
];

// Starting points when no exam is chosen.
export const KINDS = {
  photo: { label: 'Photo', w: 200, h: 230, min: 20, max: 50, clean: false },
  signature: { label: 'Signature', w: 140, h: 60, min: 10, max: 20, clean: true },
  thumb: { label: 'Thumb impression', w: 240, h: 240, min: 20, max: 50, clean: true },
  declaration: { label: 'Declaration', w: 800, h: 400, min: 50, max: 100, clean: true },
};
