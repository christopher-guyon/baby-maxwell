/* Settings for the page, in one place.
   Everything in this file is public. Never put email addresses or passwords here:
   the parents' notification emails are kept privately in Google Apps Script (README, step 5). */
window.SHOWER_CONFIG = {
  babyName: 'Maxwell',
  motherName: 'Erika',
  fatherName: 'Chris',

  // The party, in Minnesota time. "-06:00" is Central Standard Time (winter).
  eventStart: '2027-02-06T13:00:00-06:00',
  eventEnd: '2027-02-06T16:00:00-06:00',
  timeZone: 'America/Chicago',
  venueName: 'The Winter Garden',
  venueAddress: '123 Evergreen Lane, Rochester, MN',

  rsvpDeadline: '2027-01-23',
  maxPartySize: 6,

  // The Google Apps Script web app address, ending in /exec (README, step 5).
  rsvpEndpoint: '',

  // Who guests text with questions.
  contactName: 'Emma',
  contactPhone: '(507) 555-0142',
};
