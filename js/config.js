/* Settings for the page, in one place.
   Everything in this file is public. Never put email addresses or passwords here:
   the parents' notification emails are kept privately in Google Apps Script (README, step 5). */
window.SHOWER_CONFIG = {
  babyName: 'Maxwell',
  motherName: 'Erika',
  fatherName: 'Chris',

  // The July celebration, in Michigan time ("-04:00" is Eastern Daylight Time, summer).
  // The date and the address are also in index.html, the calendar file and the RSVP script (README, step 2).
  eventStart: '2027-07-10T12:00:00-04:00',
  eventEnd: '2027-07-10T16:00:00-04:00',
  timeZone: 'America/Detroit',
  venueName: 'Erika’s parents’ home',
  venueAddress: '20688 Gudith Rd, Brownstown, MI 48183',

  // The Google Apps Script web app address, ending in /exec (README, step 5).
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbxZULXxFs8KwPa0CiISf0aX_sl96JkcBPUdDHqGDTgiHMG5Cmps8OtBp6riKnfBJsbu/exec',

  // Who guests text with questions.
  contactName: 'Erika',
  contactPhone: '(734) 775-4834',
};
