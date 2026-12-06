/* Settings for the page, in one place.
   Everything in this file is public. Never put email addresses or passwords here:
   the parents' notification emails are kept privately in Google Apps Script (README, step 5). */
window.SHOWER_CONFIG = {
  babyName: 'Maxwell',
  motherName: 'Erika',
  fatherName: 'Chris',

  // The party, in Michigan time. "-05:00" is Eastern Standard Time (winter).
  eventStart: '2027-02-06T13:00:00-05:00',
  eventEnd: '2027-02-06T16:00:00-05:00',
  timeZone: 'America/Detroit',
  venueName: 'Brownstown Community Center',
  venueAddress: '21311 Telegraph Rd, Brownstown Township, MI 48183',
  // Google Maps' ID for the venue, so Directions opens exactly this place.
  venuePlaceId: 'ChIJKx4ndHFHO4gRLc4fqM-a8_k',

  rsvpDeadline: '2027-01-23',
  maxPartySize: 6,

  // The Google Apps Script web app address, ending in /exec (README, step 5).
  rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbzoHsd7tcSBTLs0FaOVH2IXla1QdQSbYn8k-RjqTejjuAnD7AHeSMq1wtofyNZa5kEMpQ/exec',

  // Who guests text with questions.
  contactName: 'Erika',
  contactPhone: '(734) 775-4834',
};
