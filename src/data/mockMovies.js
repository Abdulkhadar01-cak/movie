export const FILM_INDUSTRIES = [
  { id: 'kannada', label: 'Kannada Cinema', short: 'Kannada' },
  { id: 'hindi', label: 'Hindi Cinema (Bollywood)', short: 'Hindi' },
  { id: 'telugu', label: 'Telugu Cinema (Tollywood)', short: 'Telugu' },
  { id: 'tamil', label: 'Tamil Cinema (Kollywood)', short: 'Tamil' },
  { id: 'malayalam', label: 'Malayalam Cinema', short: 'Malayalam' },
  { id: 'hollywood', label: 'English / Hollywood', short: 'Hollywood' },
  { id: 'regional', label: 'Other Regional Cinema', short: 'Regional' },
];

export const MOCK_DATES = [
  { id: 'd-today', label: 'Today', dateText: '20 Dec' },
  { id: 'd-tmrw', label: 'Tomorrow', dateText: '21 Dec' },
  { id: 'd-wknd', label: 'Tue', dateText: '22 Dec' },
];

/**
 * Demonstration Theatre Data across 8 Indian Cities.
 * All ratings and distances (when GPS is unavailable) are clearly labeled as demo data.
 */
export const MOCK_THEATRES_LIST = [
  // Bengaluru (8 theatres)
  { theatreId: 'blr-1', theatreName: 'CineVault Grand Cinemas', cityId: 'bengaluru', area: 'Yelahanka', latitude: 13.1007, longitude: 77.5963, theatreRating: 4.7, numberOfScreens: 6, demoDistanceKm: 2.5, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },
  { theatreId: 'blr-2', theatreName: 'Orion Luxe Cinemas', cityId: 'bengaluru', area: 'Rajajinagar', latitude: 13.0110, longitude: 77.5549, theatreRating: 4.5, numberOfScreens: 5, demoDistanceKm: 5.2, image: 'linear-gradient(135deg, #1f1708 0%, #171513 60%, #3a0b0b 100%)' },
  { theatreId: 'blr-3', theatreName: 'Galaxy Multiplex', cityId: 'bengaluru', area: 'Whitefield', latitude: 12.9698, longitude: 77.7499, theatreRating: 4.4, numberOfScreens: 7, demoDistanceKm: 7.8, image: 'linear-gradient(135deg, #171513 0%, #2b0910 60%, #2e2209 100%)' },
  { theatreId: 'blr-4', theatreName: 'Royal Screens', cityId: 'bengaluru', area: 'Malleshwaram', latitude: 13.0055, longitude: 77.5692, theatreRating: 4.3, numberOfScreens: 4, demoDistanceKm: 4.4, image: 'linear-gradient(135deg, #2e1e08 0%, #080808 65%, #3a0d12 100%)' },
  { theatreId: 'blr-5', theatreName: 'Prestige Cinema', cityId: 'bengaluru', area: 'Marathahalli', latitude: 12.9592, longitude: 77.6974, theatreRating: 4.4, numberOfScreens: 5, demoDistanceKm: 9.1, image: 'linear-gradient(135deg, #330b0b 0%, #171513 60%, #2a1e08 100%)' },
  { theatreId: 'blr-6', theatreName: 'Metro Gold Cinemas', cityId: 'bengaluru', area: 'MG Road', latitude: 12.9756, longitude: 77.6066, theatreRating: 4.8, numberOfScreens: 4, demoDistanceKm: 6.0, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'blr-7', theatreName: 'Sovereign IMAX Dome', cityId: 'bengaluru', area: 'Koramangala', latitude: 12.9352, longitude: 77.6245, theatreRating: 4.6, numberOfScreens: 5, demoDistanceKm: 8.3, image: 'linear-gradient(135deg, #24080e 0%, #171513 60%, #3b2a09 100%)' },
  { theatreId: 'blr-8', theatreName: 'Aurelia 4DX Lounge', cityId: 'bengaluru', area: 'Indiranagar', latitude: 12.9784, longitude: 77.6408, theatreRating: 4.5, numberOfScreens: 3, demoDistanceKm: 6.9, image: 'linear-gradient(135deg, #2e2107 0%, #080808 65%, #300a0a 100%)' },

  // Mysuru (3 theatres)
  { theatreId: 'mys-1', theatreName: 'Royal Palace Cinemas', cityId: 'mysuru', area: 'Lashkar Mohalla', latitude: 12.3052, longitude: 76.6552, theatreRating: 4.6, numberOfScreens: 4, demoDistanceKm: 2.1, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'mys-2', theatreName: 'Grand Screens', cityId: 'mysuru', area: 'Vijayanagar', latitude: 12.3324, longitude: 76.6191, theatreRating: 4.4, numberOfScreens: 5, demoDistanceKm: 4.8, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #2e2209 100%)' },
  { theatreId: 'mys-3', theatreName: 'Chamundi Luxe Multiplex', cityId: 'mysuru', area: 'Gokulam', latitude: 12.3248, longitude: 76.6318, theatreRating: 4.3, numberOfScreens: 3, demoDistanceKm: 3.6, image: 'linear-gradient(135deg, #1f1708 0%, #171513 60%, #3a0b0b 100%)' },

  // Mangaluru (3 theatres)
  { theatreId: 'mng-1', theatreName: 'Coastal Luxe Cinemas', cityId: 'mangaluru', area: 'Hampankatta', latitude: 12.8700, longitude: 74.8420, theatreRating: 4.5, numberOfScreens: 4, demoDistanceKm: 1.9, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },
  { theatreId: 'mng-2', theatreName: 'Oceanic Screens', cityId: 'mangaluru', area: 'Bejai', latitude: 12.8857, longitude: 74.8415, theatreRating: 4.4, numberOfScreens: 5, demoDistanceKm: 3.4, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'mng-3', theatreName: 'Karavali Gold Multiplex', cityId: 'mangaluru', area: 'Kankanady', latitude: 12.8665, longitude: 74.8615, theatreRating: 4.2, numberOfScreens: 3, demoDistanceKm: 4.7, image: 'linear-gradient(135deg, #1f1708 0%, #080808 65%, #3a0d12 100%)' },

  // Hyderabad (3 theatres)
  { theatreId: 'hyd-1', theatreName: 'Deccan Grand Cinemas', cityId: 'hyderabad', area: 'Banjara Hills', latitude: 17.4156, longitude: 78.4347, theatreRating: 4.7, numberOfScreens: 6, demoDistanceKm: 3.1, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'hyd-2', theatreName: 'Skyline Multiplex', cityId: 'hyderabad', area: 'HITEC City', latitude: 17.4435, longitude: 78.3772, theatreRating: 4.6, numberOfScreens: 7, demoDistanceKm: 6.5, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },
  { theatreId: 'hyd-3', theatreName: 'Nizam Royale IMAX', cityId: 'hyderabad', area: 'Jubilee Hills', latitude: 17.4326, longitude: 78.4071, theatreRating: 4.5, numberOfScreens: 5, demoDistanceKm: 4.9, image: 'linear-gradient(135deg, #1f1708 0%, #171513 60%, #3a0b0b 100%)' },

  // Chennai (3 theatres)
  { theatreId: 'chn-1', theatreName: 'Marina Luxe Cinemas', cityId: 'chennai', area: 'Anna Salai', latitude: 13.0604, longitude: 80.2496, theatreRating: 4.6, numberOfScreens: 5, demoDistanceKm: 2.8, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },
  { theatreId: 'chn-2', theatreName: 'Royal Screens', cityId: 'chennai', area: 'Velachery', latitude: 12.9815, longitude: 80.2180, theatreRating: 4.4, numberOfScreens: 6, demoDistanceKm: 7.2, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'chn-3', theatreName: 'Coromandel Gold IMAX', cityId: 'chennai', area: 'Adyar', latitude: 13.0012, longitude: 80.2565, theatreRating: 4.5, numberOfScreens: 4, demoDistanceKm: 5.4, image: 'linear-gradient(135deg, #1f1708 0%, #080808 65%, #3a0d12 100%)' },

  // Mumbai (2 theatres)
  { theatreId: 'mum-1', theatreName: 'Arabian Sea IMAX', cityId: 'mumbai', area: 'Bandra West', latitude: 19.0596, longitude: 72.8295, theatreRating: 4.8, numberOfScreens: 6, demoDistanceKm: 3.3, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'mum-2', theatreName: 'Marine Drive Luxe', cityId: 'mumbai', area: 'Nariman Point', latitude: 18.9256, longitude: 72.8242, theatreRating: 4.6, numberOfScreens: 4, demoDistanceKm: 8.1, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },

  // Delhi (2 theatres)
  { theatreId: 'del-1', theatreName: 'Imperial Connaught Gold', cityId: 'delhi', area: 'Connaught Place', latitude: 28.6315, longitude: 77.2167, theatreRating: 4.7, numberOfScreens: 5, demoDistanceKm: 3.0, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'del-2', theatreName: 'Capital Grand Multiplex', cityId: 'delhi', area: 'Saket', latitude: 28.5245, longitude: 77.2066, theatreRating: 4.5, numberOfScreens: 6, demoDistanceKm: 7.4, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },

  // Pune (2 theatres)
  { theatreId: 'pun-1', theatreName: 'Deccan Crown Luxe', cityId: 'pune', area: 'Koregaon Park', latitude: 18.5362, longitude: 73.8940, theatreRating: 4.6, numberOfScreens: 5, demoDistanceKm: 2.9, image: 'linear-gradient(135deg, #3b2a09 0%, #171513 60%, #2b0910 100%)' },
  { theatreId: 'pun-2', theatreName: 'Sahyadri IMAX Screens', cityId: 'pune', area: 'Baner', latitude: 18.5590, longitude: 73.7868, theatreRating: 4.4, numberOfScreens: 4, demoDistanceKm: 6.8, image: 'linear-gradient(135deg, #2b0910 0%, #171513 60%, #42300c 100%)' },
];

export const MOCK_CITIES = [
  { cityId: 'bengaluru', cityName: 'Bengaluru', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'bengaluru') },
  { cityId: 'mysuru', cityName: 'Mysuru', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'mysuru') },
  { cityId: 'mangaluru', cityName: 'Mangaluru', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'mangaluru') },
  { cityId: 'hyderabad', cityName: 'Hyderabad', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'hyderabad') },
  { cityId: 'chennai', cityName: 'Chennai', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'chennai') },
  { cityId: 'mumbai', cityName: 'Mumbai', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'mumbai') },
  { cityId: 'delhi', cityName: 'Delhi', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'delhi') },
  { cityId: 'pune', cityName: 'Pune', theatres: MOCK_THEATRES_LIST.filter((t) => t.cityId === 'pune') },
];

const SHOWTIME_TEMPLATES = [
  [
    { id: 'st-a1', time: '10:00 AM', label: 'Morning', format: 'Laser 2K', seatAvailability: '48 seats available' },
    { id: 'st-a2', time: '01:30 PM', label: 'Matinee', format: 'IMAX 3D', seatAvailability: '34 seats available' },
    { id: 'st-a3', time: '04:30 PM', label: 'Evening', format: 'Dolby Atmos', seatAvailability: '22 seats available' },
    { id: 'st-a4', time: '07:30 PM', label: 'Prime', format: 'IMAX 3D', seatAvailability: '16 seats available' },
  ],
  [
    { id: 'st-b1', time: '11:15 AM', label: 'Morning', format: 'Dolby Atmos', seatAvailability: '52 seats available' },
    { id: 'st-b2', time: '02:45 PM', label: 'Matinee', format: '4DX Luxury', seatAvailability: '29 seats available' },
    { id: 'st-b3', time: '06:30 PM', label: 'Prime', format: 'IMAX 3D', seatAvailability: '19 seats available' },
    { id: 'st-b4', time: '09:50 PM', label: 'Late Show', format: 'Dolby Atmos', seatAvailability: '41 seats available' },
  ],
];

function m(
  id,
  title,
  industry,
  language,
  genre,
  duration,
  rating,
  releaseStatus,
  price,
  accentColor,
  tagline,
  synopsis,
  isRecent = false,
  movieRating = 8.2
) {
  return {
    id,
    movieId: id,
    title,
    industry,
    language,
    genre,
    duration,
    rating,
    releaseStatus,
    availabilityStatus: releaseStatus,
    isRecent,
    movieRating,
    ratingSource: 'Demonstration Rating',
    poster: id,
    format: releaseStatus === 'Coming Soon' ? 'IMAX Preview' : 'IMAX 3D • Atmos',
    price,
    accentColor,
    tagline,
    synopsis,
    showtimes: SHOWTIME_TEMPLATES[0],
  };
}

export const MOCK_MOVIES = [
  // 1. KANNADA CINEMA (20)
  m('kantara', 'Kantara', 'kannada', 'Kannada', 'Action / Folklore', '2h 28m', 'UA', 'Now Showing', 360, '#8B1717', 'A legend from the sacred forest.', 'A fiery villager clashes with an upright forest officer over ancestral land and local traditions.', true, 8.2),
  m('kgf-1', 'KGF Chapter 1', 'kannada', 'Kannada', 'Period Action', '2h 36m', 'UA', 'Now Showing', 340, '#9C7135', 'The rise of a rebel.', 'An ambitious young man enters the ruthless gold fields of Kolar to fulfill a promise.', false, 8.2),
  m('kgf-2', 'KGF Chapter 2', 'kannada', 'Kannada', 'Action Drama', '2h 48m', 'UA', 'Now Showing', 420, '#D4AF37', 'The empire strikes back.', 'Rocky defends his hard-won territory against relentless enemies and political forces.', true, 8.3),
  m('777-charlie', '777 Charlie', 'kannada', 'Kannada', 'Adventure Drama', '2h 44m', 'U', 'Now Showing', 320, '#9C7135', 'A journey of unconditional love.', 'A lonely factory worker finds new purpose when an energetic stray dog enters his life.', false, 8.7),
  m('sse', 'Sapta Sagaradaache Ello', 'kannada', 'Kannada', 'Romantic Drama', '2h 22m', 'UA', 'Now Showing', 340, '#8B1717', 'Beyond the seven seas.', 'Two lovers navigate devotion, sacrifice, and the passage of time.', true, 8.4),
  m('ggvv', 'Garuda Gamana Vrishabha Vahana', 'kannada', 'Kannada', 'Crime Drama', '2h 25m', 'A', 'Now Showing', 330, '#8B1717', 'Two brothers, one coastal town.', 'Loyalty and ego collide in Mangaluru as two childhood friends rise to power.', false, 8.4),
  m('ugramm', 'Ugramm', 'kannada', 'Kannada', 'Action Thriller', '2h 12m', 'UA', 'Now Showing', 300, '#9C7135', 'Calm before the storm.', 'A quiet mechanic is forced to confront his violent past.', false, 8.0),
  m('lucia', 'Lucia', 'kannada', 'Kannada', 'Sci-Fi Thriller', '2h 15m', 'UA', 'Now Showing', 310, '#D4AF37', 'Dreams within dreams.', 'An insomniac theatre usher takes a mysterious pill that blurs reality and dreams.', false, 8.3),
  m('ulidavaru-kandanthe', 'Ulidavaru Kandanthe', 'kannada', 'Kannada', 'Neo-Noir', '2h 27m', 'UA', 'Now Showing', 310, '#9C7135', 'As seen by the rest.', 'Five interconnected perspectives unravel a coastal town mystery.', false, 8.4),
  m('kirik-party', 'Kirik Party', 'kannada', 'Kannada', 'Campus Drama', '2h 45m', 'U', 'Now Showing', 290, '#D4AF37', 'Memories that never fade.', 'A mischievous engineering student transforms through friendship and heartbreak.', false, 8.2),
  m('rajakumara', 'Rajakumara', 'kannada', 'Kannada', 'Family Drama', '2h 28m', 'U', 'Now Showing', 320, '#9C7135', 'Duty, family, and grace.', 'A devoted son returns home to protect his family’s values.', false, 7.9),
  m('tagaru', 'Tagaru', 'kannada', 'Kannada', 'Cop Action', '2h 10m', 'A', 'Now Showing', 330, '#8B1717', 'Relentless pursuit.', 'An uncompromising police officer wages war against an underworld syndicate.', false, 7.8),
  m('vikrant-rona', 'Vikrant Rona', 'kannada', 'Kannada', 'Mystery Thriller', '2h 28m', 'UA', 'Now Showing', 380, '#8B1717', 'The world of phantom.', 'A mysterious inspector arrives in a rainforest village plagued by strange disappearances.', false, 7.5),
  m('kaatera', 'Kaatera', 'kannada', 'Kannada', 'Period Drama', '2h 42m', 'UA', 'Now Showing', 360, '#9C7135', 'Voice of the oppressed.', 'A blacksmith stands up for agrarian rights in 1970s rural Karnataka.', true, 8.1),
  m('max-kn', 'Max', 'kannada', 'Kannada', 'Action Thriller', '2h 14m', 'UA', 'Now Showing', 370, '#8B1717', 'One night of reckoning.', 'An inspector must survive and resolve a volatile standoff before dawn.', true, 8.0),
  m('bagheera', 'Bagheera', 'kannada', 'Kannada', 'Action Vigilante', '2h 38m', 'UA', 'Now Showing', 370, '#D4AF37', 'Justice in the shadows.', 'An idealistic cop adopts a masked persona to fight deep-rooted corruption.', true, 7.7),
  m('ui-kn', 'UI', 'kannada', 'Kannada', 'Sci-Fi Satire', '2h 16m', 'UA', 'Now Showing', 350, '#D4AF37', 'Enter the mindscape.', 'A surreal battle of wits unfolds inside a dystopian psychological realm.', true, 7.9),
  m('bheema', 'Bheema', 'kannada', 'Kannada', 'Crime Action', '2h 22m', 'A', 'Now Showing', 340, '#8B1717', 'Streets of fire.', 'A fearless vigilante takes on a ruthless drug nexus.', true, 7.6),
  m('martin', 'Martin', 'kannada', 'Kannada', 'Spy Action', '2h 27m', 'UA', 'Now Showing', 360, '#9C7135', 'Identity unknown.', 'An amnesiac operative uncovers a global conspiracy while piecing together his past.', false, 7.2),
  m('kantara-ch1', 'Kantara: Chapter 1', 'kannada', 'Kannada', 'Mythic Action', '2h 35m', 'UA', 'Coming Soon', 450, '#D4AF37', 'The origin of the legend.', 'Upcoming prequel exploring the ancient roots of the coastal guardian spirits (Demo Entry).', true, 8.5),

  // 2. HINDI CINEMA (20)
  m('3-idiots', '3 Idiots', 'hindi', 'Hindi', 'Comedy Drama', '2h 50m', 'UA', 'Now Showing', 350, '#9C7135', 'Chase excellence, not success.', 'Two friends embark on a quest to reunite with their long-lost college companion.', false, 8.4),
  m('dangal', 'Dangal', 'hindi', 'Hindi', 'Sports Drama', '2h 41m', 'U', 'Now Showing', 360, '#8B1717', 'Strength knows no gender.', 'A former wrestler trains his daughters to become world-class champions.', false, 8.3),
  m('jawan', 'Jawan', 'hindi', 'Hindi', 'Action Thriller', '2h 49m', 'UA', 'Now Showing', 420, '#8B1717', 'A man on a mission.', 'A vigilante leads an elite team to confront systemic injustice.', true, 7.8),
  m('pathaan', 'Pathaan', 'hindi', 'Hindi', 'Spy Action', '2h 26m', 'UA', 'Now Showing', 400, '#9C7135', 'No mission is impossible.', 'An exiled intelligence agent returns to stop a rogue mercenary organization.', false, 7.5),
  m('znmd', 'Zindagi Na Milegi Dobara', 'hindi', 'Hindi', 'Road Drama', '2h 35m', 'U', 'Now Showing', 340, '#D4AF37', 'Live in the moment.', 'Three friends reunite for a transformative road trip across Spain.', false, 8.2),
  m('stree-2', 'Stree 2', 'hindi', 'Hindi', 'Horror Comedy', '2h 27m', 'UA', 'Now Showing', 380, '#8B1717', 'The town faces a new mystery.', 'Chanderi’s protectors reunite when a new supernatural threat haunts the town.', true, 8.0),
  m('chhichhore', 'Chhichhore', 'hindi', 'Hindi', 'Drama', '2h 23m', 'UA', 'Now Showing', 320, '#9C7135', 'Losers can still win.', 'A father shares nostalgic hostel memories to inspire his son.', false, 8.3),
  m('drishyam-2-hi', 'Drishyam 2', 'hindi', 'Hindi', 'Crime Thriller', '2h 20m', 'UA', 'Now Showing', 360, '#8B1717', 'The truth resurfaces.', 'Seven years later, Vijay Salgaonkar faces a sharper investigation.', false, 8.2),
  m('andhadhun', 'Andhadhun', 'hindi', 'Hindi', 'Black Comedy Thriller', '2h 19m', 'UA', 'Now Showing', 340, '#D4AF37', 'What you see is not all.', 'A blind pianist becomes entangled in a murder mystery.', false, 8.2),
  m('lagaan', 'Lagaan', 'hindi', 'Hindi', 'Period Sports', '3h 44m', 'U', 'Now Showing', 330, '#9C7135', 'One game for freedom.', 'Villagers challenge British officers to a high-stakes cricket match.', false, 8.1),
  m('sholay', 'Sholay (Restored)', 'hindi', 'Hindi', 'Classic Action', '3h 18m', 'UA', 'Now Showing', 320, '#8B1717', 'An eternal saga.', 'Two outlaws are hired to defend a village from a ruthless bandit.', false, 8.1),
  m('pk', 'PK', 'hindi', 'Hindi', 'Sci-Fi Satire', '2h 33m', 'UA', 'Now Showing', 330, '#D4AF37', 'Questions from afar.', 'An alien stranded on Earth questions human customs and dogma.', false, 8.1),
  m('bajrangi-bhaijaan', 'Bajrangi Bhaijaan', 'hindi', 'Hindi', 'Drama', '2h 39m', 'U', 'Now Showing', 340, '#9C7135', 'A promise across borders.', 'A kindhearted man journeys to reunite a lost girl with her family.', false, 8.1),
  m('tumbbad', 'Tumbbad', 'hindi', 'Hindi', 'Mythic Horror', '1h 44m', 'A', 'Now Showing', 360, '#8B1717', 'Greed has a price.', 'A family’s obsession with an ancient cursed treasure spans generations.', false, 8.2),
  m('12th-fail', '12th Fail', 'hindi', 'Hindi', 'Biographical Drama', '2h 27m', 'U', 'Now Showing', 340, '#D4AF37', 'Restart.', 'Based on the inspiring journey of an aspirant overcoming immense odds.', true, 8.8),
  m('animal-hi', 'Animal', 'hindi', 'Hindi', 'Action Drama', '3h 21m', 'A', 'Now Showing', 410, '#8B1717', 'Unfiltered obsession.', 'A son’s fierce devotion to his father spirals into a violent underworld conflict.', true, 7.6),
  m('fighter-hi', 'Fighter', 'hindi', 'Hindi', 'Aerial Action', '2h 46m', 'UA', 'Now Showing', 420, '#9C7135', 'Guardians of the sky.', 'Elite air force pilots unite to defend the skies against an imminent threat.', true, 7.5),
  m('kill-hi', 'Kill', 'hindi', 'Hindi', 'Action Thriller', '1h 45m', 'A', 'Now Showing', 380, '#8B1717', 'No exit on this train.', 'A commando battles armed mercenaries aboard an overnight express train.', true, 8.1),
  m('singham-again', 'Singham Again', 'hindi', 'Hindi', 'Cop Action', '2h 24m', 'UA', 'Now Showing', 390, '#D4AF37', 'Roar of justice.', 'A celebrated police squad embarks on a high-octane rescue mission.', true, 7.4),
  m('war-2', 'War 2', 'hindi', 'Hindi', 'Spy Action', '2h 30m', 'UA', 'Coming Soon', 460, '#D4AF37', 'The next chapter of espionage.', 'Upcoming high-stakes action thriller in the spy universe (Demo Entry).', true, 8.0),

  // 3. TELUGU CINEMA (20)
  m('rrr', 'RRR', 'telugu', 'Telugu', 'Period Action', '3h 07m', 'UA', 'Now Showing', 450, '#8B1717', 'Fire meets water.', 'Two legendary revolutionaries forge an unstoppable bond against colonial rule.', true, 8.0),
  m('baahubali', 'Baahubali: The Beginning', 'telugu', 'Telugu', 'Epic Fantasy', '2h 39m', 'UA', 'Now Showing', 400, '#D4AF37', 'Rise of the warrior.', 'A young man raised in a village discovers his royal heritage in Mahishmati.', false, 8.0),
  m('baahubali-2', 'Baahubali 2: The Conclusion', 'telugu', 'Telugu', 'Epic Fantasy', '2h 47m', 'UA', 'Now Showing', 420, '#D4AF37', 'The crown awaits.', 'Mahendra Baahubali learns the truth of his father’s betrayal and reclaims the throne.', false, 8.2),
  m('pushpa', 'Pushpa: The Rise', 'telugu', 'Telugu', 'Action Drama', '2h 59m', 'UA', 'Now Showing', 380, '#8B1717', 'Never bow down.', 'A resolute laborer climbs the ranks of a dangerous red sandalwood syndicate.', false, 7.8),
  m('pushpa-2', 'Pushpa 2: The Rule', 'telugu', 'Telugu', 'Action Drama', '3h 15m', 'UA', 'Now Showing', 460, '#9C7135', 'The rule begins.', 'Pushpa Raj consolidates power while facing fierce rivals across borders.', true, 8.1),
  m('eega', 'Eega', 'telugu', 'Telugu', 'Fantasy Action', '2h 25m', 'UA', 'Now Showing', 320, '#9C7135', 'Vengeance takes flight.', 'Reincarnated as a housefly, a young man protects his loved one.', false, 7.9),
  m('arjun-reddy', 'Arjun Reddy', 'telugu', 'Telugu', 'Romantic Drama', '3h 02m', 'A', 'Now Showing', 330, '#8B1717', 'Love and fury.', 'A brilliant yet volatile surgeon spirals after heartbreak.', false, 8.0),
  m('sita-ramam', 'Sita Ramam', 'telugu', 'Telugu', 'Romantic Drama', '2h 43m', 'U', 'Now Showing', 340, '#D4AF37', 'Written in the stars.', 'A soldier’s life changes forever after receiving an anonymous letter from Sita.', false, 8.5),
  m('kalki-2898', 'Kalki 2898 AD', 'telugu', 'Telugu', 'Sci-Fi Mythic', '3h 01m', 'UA', 'Now Showing', 480, '#D4AF37', 'A new era awakens.', 'In a dystopian future, ancient prophecies collide with futuristic bounty hunters.', true, 8.1),
  m('magadheera', 'Magadheera', 'telugu', 'Telugu', 'Fantasy Action', '2h 27m', 'UA', 'Now Showing', 340, '#9C7135', 'Love across centuries.', 'A warrior and a princess are reincarnated 400 years later to fulfill destiny.', false, 7.9),
  m('rangasthalam', 'Rangasthalam', 'telugu', 'Telugu', 'Period Drama', '2h 59m', 'UA', 'Now Showing', 350, '#8B1717', 'Echoes of the village.', 'Two brothers challenge a corrupt village president in the 1980s.', false, 8.2),
  m('jersey-te', 'Jersey', 'telugu', 'Telugu', 'Sports Drama', '2h 37m', 'U', 'Now Showing', 330, '#9C7135', 'Never too late to dream.', 'A former cricketer returns to the pitch in his mid-thirties for his son.', false, 8.5),
  m('mahanati', 'Mahanati', 'telugu', 'Telugu', 'Biographical Drama', '2h 57m', 'U', 'Now Showing', 330, '#D4AF37', 'The legend of Savitri.', 'The poignant rise and legacy of South India’s iconic actress.', false, 8.4),
  m('salaar', 'Salaar: Part 1', 'telugu', 'Telugu', 'Action Drama', '2h 55m', 'A', 'Now Showing', 430, '#8B1717', 'The most violent man.', 'Two childhood friends become reluctant adversaries in Khansaar.', true, 7.9),
  m('devara', 'Devara: Part 1', 'telugu', 'Telugu', 'Coastal Action', '2h 56m', 'UA', 'Now Showing', 420, '#8B1717', 'Fear of the sea.', 'A fearless coastal leader’s legacy haunts the smugglers of the Red Sea.', true, 7.6),
  m('hanuman-te', 'Hanu-Man', 'telugu', 'Telugu', 'Superhero Fantasy', '2h 38m', 'UA', 'Now Showing', 380, '#D4AF37', 'Strength of devotion.', 'An ordinary young man gains divine powers to protect Anjanadri.', true, 8.1),
  m('hi-nanna', 'Hi Nanna', 'telugu', 'Telugu', 'Family Drama', '2h 35m', 'U', 'Now Showing', 340, '#9C7135', 'A father’s untold story.', 'A single father and his daughter’s quiet life changes when a stranger arrives.', true, 8.2),
  m('guntur-kaaram', 'Guntur Kaaram', 'telugu', 'Telugu', 'Action Drama', '2h 39m', 'UA', 'Now Showing', 370, '#8B1717', 'Fiery reckoning.', 'A spirited man confronts estranged family politics and buried truths.', false, 7.3),
  m('lucky-baskhar', 'Lucky Baskhar', 'telugu', 'Telugu', 'Crime Thriller', '2h 30m', 'UA', 'Now Showing', 380, '#D4AF37', 'Fortune favors the bold.', 'A bank cashier navigates high-stakes financial schemes in 1980s Bombay.', true, 8.3),
  m('spirit', 'Spirit', 'telugu', 'Telugu', 'Cop Action', '2h 35m', 'UA', 'Coming Soon', 450, '#8B1717', 'Justice without compromise.', 'Upcoming intense action drama (Demo Entry).', true, 8.4),

  // 4. TAMIL CINEMA (20)
  m('vikram', 'Vikram', 'tamil', 'Tamil', 'Action Thriller', '2h 55m', 'UA', 'Now Showing', 420, '#8B1717', 'Once upon a time there lived a ghost.', 'A special investigator uncovers a masked vigilante network.', true, 8.3),
  m('leo', 'Leo', 'tamil', 'Tamil', 'Action Thriller', '2h 44m', 'UA', 'Now Showing', 410, '#8B1717', 'Bloody sweet.', 'A mild-mannered cafe owner’s peaceful life is shattered by a cartel.', true, 7.8),
  m('master', 'Master', 'tamil', 'Tamil', 'Action Drama', '2h 59m', 'UA', 'Now Showing', 360, '#9C7135', 'Rule the system.', 'An unconventional professor confronts a powerful crime boss.', false, 7.8),
  m('jailer', 'Jailer', 'tamil', 'Tamil', 'Action Comedy', '2h 48m', 'UA', 'Now Showing', 400, '#D4AF37', 'The tiger awakens.', 'A retired jailer sets out on a relentless mission to rescue his family.', true, 7.9),
  m('ponniyin-selvan', 'Ponniyin Selvan: I', 'tamil', 'Tamil', 'Historical Epic', '2h 47m', 'UA', 'Now Showing', 420, '#D4AF37', 'The Chola legacy.', 'Political intrigue and royal succession unfold across the Chola empire.', false, 7.9),
  m('ponniyin-selvan-2', 'Ponniyin Selvan: II', 'tamil', 'Tamil', 'Historical Epic', '2h 44m', 'UA', 'Now Showing', 420, '#D4AF37', 'Destiny of the empire.', 'Arulmozhi Varman faces betrayal and war to protect the Chola throne.', false, 8.0),
  m('kaithi', 'Kaithi', 'tamil', 'Tamil', 'Action Thriller', '2h 25m', 'UA', 'Now Showing', 340, '#8B1717', 'One night, no turning back.', 'An ex-convict races against time to save poisoned police officers.', false, 8.4),
  m('96-ta', '96', 'tamil', 'Tamil', 'Romantic Drama', '2h 38m', 'U', 'Now Showing', 310, '#9C7135', 'Memories of first love.', 'Two high school sweethearts reunite after twenty-two years.', false, 8.5),
  m('enthiran', 'Enthiran', 'tamil', 'Tamil', 'Sci-Fi Action', '2h 45m', 'U', 'Now Showing', 360, '#D4AF37', 'When machine feels.', 'A scientist creates an android whose evolving emotions spark chaos.', false, 7.9),
  m('soorarai-pottru', 'Soorarai Pottru', 'tamil', 'Tamil', 'Biographical Drama', '2h 33m', 'U', 'Now Showing', 340, '#9C7135', 'Touch the sky.', 'A former air force captain dreams of launching a low-cost airline.', false, 8.6),
  m('asuran', 'Asuran', 'tamil', 'Tamil', 'Action Drama', '2h 21m', 'UA', 'Now Showing', 330, '#8B1717', 'Protect your own.', 'A quiet farmer must flee with his family when conflict erupts over land.', false, 8.4),
  m('vada-chennai', 'Vada Chennai', 'tamil', 'Tamil', 'Crime Saga', '2h 44m', 'A', 'Now Showing', 350, '#8B1717', 'Chronicles of North Madras.', 'A carrom player is drawn into decades of gang rivalry and politics.', false, 8.4),
  m('vikram-vedha', 'Vikram Vedha', 'tamil', 'Tamil', 'Neo-Noir Thriller', '2h 27m', 'UA', 'Now Showing', 340, '#9C7135', 'Good vs evil blurred.', 'A cunning gangster challenges an honest cop with moral riddles.', false, 8.2),
  m('maharaja', 'Maharaja', 'tamil', 'Tamil', 'Mystery Thriller', '2h 21m', 'UA', 'Now Showing', 390, '#8B1717', 'A missing iron dustbin.', 'A quiet barber’s strange police complaint unravels a web of vengeance.', true, 8.5),
  m('amaran', 'Amaran', 'tamil', 'Tamil', 'Biographical War', '2h 47m', 'UA', 'Now Showing', 400, '#D4AF37', 'Valor and sacrifice.', 'Tribute to the courage and life of Major Mukund Varadarajan.', true, 8.3),
  m('vettaiyan', 'Vettaiyan', 'tamil', 'Tamil', 'Cop Drama', '2h 43m', 'UA', 'Now Showing', 390, '#9C7135', 'The hunter’s conscience.', 'A veteran officer questions the ethics of encounter justice.', true, 7.6),
  m('goat-ta', 'The Greatest of All Time', 'tamil', 'Tamil', 'Sci-Fi Spy', '3h 03m', 'UA', 'Now Showing', 400, '#D4AF37', 'Past meets future.', 'A retired anti-terrorist agent confronts a ghost from his own past.', true, 7.4),
  m('viduthalai-2', 'Viduthalai Part 2', 'tamil', 'Tamil', 'Crime Drama', '2h 52m', 'A', 'Now Showing', 370, '#8B1717', 'The ideological conflict.', 'The capture of a rebel leader forces a constable to question loyalties.', true, 8.1),
  m('lubber-pandhu', 'Lubber Pandhu', 'tamil', 'Tamil', 'Sports Drama', '2h 26m', 'U', 'Now Showing', 320, '#9C7135', 'Pride on the pitch.', 'Two street-cricket rivals clash over ego, skill, and family bonds.', true, 8.2),
  m('coolie', 'Coolie', 'tamil', 'Tamil', 'Action', '2h 38m', 'UA', 'Coming Soon', 440, '#9C7135', 'Gold and grit.', 'Upcoming high-octane action spectacle (Demo Entry).', true, 8.3),

  // 5. MALAYALAM CINEMA (20)
  m('drishyam', 'Drishyam', 'malayalam', 'Malayalam', 'Crime Thriller', '2h 40m', 'U', 'Now Showing', 320, '#8B1717', 'A family’s ultimate alibi.', 'A resourceful cable operator goes to extraordinary lengths to protect his family.', false, 8.4),
  m('premam', 'Premam', 'malayalam', 'Malayalam', 'Romance Drama', '2h 36m', 'U', 'Now Showing', 300, '#9C7135', 'Three stages of love.', 'George navigates heartbreak, friendship, and love across three chapters.', false, 8.3),
  m('manjummel-boys', 'Manjummel Boys', 'malayalam', 'Malayalam', 'Survival Thriller', '2h 15m', 'U', 'Now Showing', 360, '#8B1717', 'No friend left behind.', 'Friends fight impossible odds when one falls into the Guna Caves.', true, 8.4),
  m('bangalore-days', 'Bangalore Days', 'malayalam', 'Malayalam', 'Drama', '2h 51m', 'U', 'Now Showing', 320, '#D4AF37', 'Three cousins, one city.', 'Three close cousins chase dreams, love, and adulthood in Bengaluru.', false, 8.3),
  m('aavesham', 'Aavesham', 'malayalam', 'Malayalam', 'Action Comedy', '2h 38m', 'UA', 'Now Showing', 380, '#D4AF37', 'Unpredictable energy.', 'Three college students befriend an eccentric local gangster.', true, 8.2),
  m('kumbalangi-nights', 'Kumbalangi Nights', 'malayalam', 'Malayalam', 'Family Drama', '2h 15m', 'U', 'Now Showing', 310, '#9C7135', 'Bonds forged by the backwaters.', 'Four estranged brothers learn the meaning of family in a fishing village.', false, 8.5),
  m('2018-ml', '2018: Everyone is a Hero', 'malayalam', 'Malayalam', 'Survival Drama', '2h 30m', 'UA', 'Now Showing', 360, '#8B1717', 'Humanity above all.', 'Ordinary people unite during the devastating Kerala floods.', false, 8.3),
  m('lucifer-ml', 'Lucifer', 'malayalam', 'Malayalam', 'Political Thriller', '2h 55m', 'UA', 'Now Showing', 370, '#8B1717', 'Blood, power, and silence.', 'A power vacuum follows a leader’s death, drawing Stephen into the fray.', false, 7.8),
  m('premulu', 'Premalu', 'malayalam', 'Malayalam', 'Romantic Comedy', '2h 36m', 'U', 'Now Showing', 340, '#D4AF37', 'Love in Hyderabad.', 'A carefree graduate moves to Hyderabad and falls for an IT professional.', true, 8.1),
  m('bramayugam', 'Bramayugam', 'malayalam', 'Malayalam', 'Folk Horror', '2h 19m', 'UA', 'Now Showing', 360, '#9C7135', 'The age of madness.', 'A folk singer seeking shelter in a mansion uncovers dark sorcery.', true, 8.0),
  m('aadujeevitham', 'Aadujeevitham: The Goat Life', 'malayalam', 'Malayalam', 'Survival Drama', '2h 53m', 'UA', 'Now Showing', 390, '#9C7135', 'Hope across the desert.', 'A migrant worker endures years of isolation in the Arabian desert.', true, 8.0),
  m('kishkindha-kaandam', 'Kishkindha Kaandam', 'malayalam', 'Malayalam', 'Mystery Drama', '2h 05m', 'UA', 'Now Showing', 350, '#8B1717', 'Whispers in the reserve.', 'Strange events unfold around a retired officer’s missing firearm.', true, 8.3),
  m('arm-ml', 'ARM (Ajayante Randam Moshanam)', 'malayalam', 'Malayalam', 'Fantasy Action', '2h 26m', 'UA', 'Now Showing', 380, '#D4AF37', 'Three generations, one lamp.', 'Three lookalikes across eras guard a sacred cosmic treasure.', true, 7.8),
  m('marco-ml', 'Marco', 'malayalam', 'Malayalam', 'Action Thriller', '2h 25m', 'A', 'Now Showing', 390, '#8B1717', 'Unleashed.', 'A fierce protector vows vengeance against a ruthless crime family.', true, 7.9),
  m('sookshmadarshini', 'Sookshmadarshini', 'malayalam', 'Malayalam', 'Mystery Thriller', '2h 22m', 'UA', 'Now Showing', 340, '#9C7135', 'Every detail matters.', 'An observant neighbor suspects foul play behind a family’s smiles.', true, 8.1),
  m('minnal-murali', 'Minnal Murali', 'malayalam', 'Malayalam', 'Superhero Action', '2h 38m', 'UA', 'Now Showing', 330, '#D4AF37', 'Lightning strikes twice.', 'A small-town tailor gains superpowers after a freak lightning strike.', false, 7.9),
  m('maheshinte-prathikaaram', 'Maheshinte Prathikaaram', 'malayalam', 'Malayalam', 'Comedy Drama', '2h 01m', 'U', 'Now Showing', 300, '#9C7135', 'Quiet resolve.', 'A studio photographer vows not to wear footwear until he settles a score.', false, 8.3),
  m('ustad-hotel', 'Ustad Hotel', 'malayalam', 'Malayalam', 'Drama', '2h 31m', 'U', 'Now Showing', 310, '#D4AF37', 'Soul in every spice.', 'An aspiring chef discovers purpose at his grandfather’s beachside eatery.', false, 8.2),
  m('charlie-ml', 'Charlie', 'malayalam', 'Malayalam', 'Adventure Romance', '2h 10m', 'U', 'Now Showing', 310, '#9C7135', 'Follow the footprints.', 'A woman tracks down the enigmatic artist who once lived in her room.', false, 8.0),
  m('l2-empuraan', 'L2: Empuraan', 'malayalam', 'Malayalam', 'Political Action', '2h 45m', 'UA', 'Coming Soon', 440, '#8B1717', 'The return of Stephen.', 'Upcoming sequel expanding the Lucifer saga (Demo Entry).', true, 8.3),

  // 6. ENGLISH / HOLLYWOOD (20)
  m('interstellar', 'Interstellar', 'hollywood', 'English', 'Sci-Fi Epic', '2h 49m', 'UA', 'Now Showing', 500, '#D4AF37', 'Mankind was born on Earth.', 'Explorers travel through a wormhole in search of a new home for humanity.', false, 8.7),
  m('inception', 'Inception', 'hollywood', 'English', 'Sci-Fi Heist', '2h 28m', 'UA', 'Now Showing', 460, '#9C7135', 'Your mind is the scene of the crime.', 'A skilled extractor enters layered dreams to plant an idea.', false, 8.8),
  m('oppenheimer', 'Oppenheimer', 'hollywood', 'English', 'Biographical Drama', '3h 00m', 'UA', 'Now Showing', 480, '#8B1717', 'The world forever changes.', 'The story of J. Robert Oppenheimer and the creation of the atomic age.', true, 8.3),
  m('dark-knight', 'The Dark Knight', 'hollywood', 'English', 'Action Crime', '2h 32m', 'UA', 'Now Showing', 450, '#8B1717', 'Why so serious?', 'Batman faces his greatest psychological test when the Joker strikes Gotham.', false, 9.0),
  m('avengers-endgame', 'Avengers: Endgame', 'hollywood', 'English', 'Superhero Epic', '3h 01m', 'UA', 'Now Showing', 490, '#D4AF37', 'Part of the journey is the end.', 'The surviving Avengers assemble one final time to reverse the snap.', false, 8.4),
  m('dune-1', 'Dune', 'hollywood', 'English', 'Sci-Fi Epic', '2h 35m', 'UA', 'Now Showing', 470, '#9C7135', 'Fear is the mind-killer.', 'Paul Atreides journeys to the dangerous desert planet Arrakis.', false, 8.0),
  m('dune-2', 'Dune: Part Two', 'hollywood', 'English', 'Sci-Fi Adventure', '2h 46m', 'UA', 'Now Showing', 520, '#D4AF37', 'Long live the fighters.', 'Paul Atreides unites with the Fremen on a path of destiny across Arrakis.', true, 8.5),
  m('avatar-2', 'Avatar: The Way of Water', 'hollywood', 'English', 'Sci-Fi Fantasy', '3h 12m', 'UA', 'Now Showing', 540, '#9C7135', 'Return to Pandora.', 'Jake Sully and his family seek refuge among Pandora’s oceanic clans.', false, 7.6),
  m('spiderman-nwh', 'Spider-Man: No Way Home', 'hollywood', 'English', 'Action Adventure', '2h 28m', 'UA', 'Now Showing', 460, '#8B1717', 'The multiverse unleashed.', 'Peter Parker seeks help from Doctor Strange after his identity is revealed.', false, 8.2),
  m('gladiator-2', 'Gladiator II', 'hollywood', 'English', 'Historical Action', '2h 28m', 'A', 'Now Showing', 490, '#8B1717', 'What we do in life echoes.', 'Lucius enters the Colosseum as Rome’s future hangs in the balance.', true, 7.7),
  m('deadpool-wolverine', 'Deadpool & Wolverine', 'hollywood', 'English', 'Action Comedy', '2h 08m', 'A', 'Now Showing', 470, '#8B1717', 'Worlds collide.', 'An unlikely duo teams up to save their universe from erasure.', true, 7.9),
  m('inside-out-2', 'Inside Out 2', 'hollywood', 'English', 'Animation', '1h 36m', 'U', 'Now Showing', 400, '#D4AF37', 'Make room for new emotions.', 'Riley’s mind headquarters welcomes Anxiety, Envy, Ennui, and Embarrassment.', true, 7.8),
  m('wild-robot', 'The Wild Robot', 'hollywood', 'English', 'Sci-Fi Animation', '1h 42m', 'U', 'Now Showing', 420, '#9C7135', 'Discover your true nature.', 'A shipwrecked robot learns to survive and bond with island wildlife.', true, 8.3),
  m('wicked-hw', 'Wicked', 'hollywood', 'English', 'Musical Fantasy', '2h 40m', 'U', 'Now Showing', 460, '#D4AF37', 'Everyone deserves a chance to fly.', 'The untold story of the witches of Oz before Dorothy’s arrival.', true, 8.0),
  m('mufasa-hw', 'Mufasa: The Lion King', 'hollywood', 'English', 'Adventure', '1h 58m', 'U', 'Now Showing', 440, '#9C7135', 'A king wasn’t born.', 'Rafiki relays the legend of Mufasa’s rise from orphaned cub to king.', true, 7.5),
  m('top-gun-maverick', 'Top Gun: Maverick', 'hollywood', 'English', 'Aerial Action', '2h 11m', 'UA', 'Now Showing', 460, '#D4AF37', 'Feel the need.', 'Maverick trains a new detachment of graduates for a daring mission.', false, 8.2),
  m('john-wick-4', 'John Wick: Chapter 4', 'hollywood', 'English', 'Neo-Noir Action', '2h 49m', 'A', 'Now Showing', 460, '#8B1717', 'No way back.', 'John Wick uncovers a path to defeating the High Table.', false, 7.8),
  m('blade-runner-2049', 'Blade Runner 2049', 'hollywood', 'English', 'Sci-Fi Noir', '2h 44m', 'A', 'Now Showing', 450, '#9C7135', 'More human than human.', 'A young blade runner’s discovery leads him to seek Rick Deckard.', false, 8.0),
  m('shawshank', 'The Shawshank Redemption', 'hollywood', 'English', 'Classic Drama', '2h 22m', 'A', 'Now Showing', 400, '#9C7135', 'Hope can set you free.', 'Two imprisoned men bond over decades, finding solace and redemption.', false, 9.3),
  m('odyssey', 'The Odyssey', 'hollywood', 'English', 'Mythic Epic', '2h 50m', 'UA', 'Coming Soon', 550, '#D4AF37', 'An epic voyage home.', 'Upcoming grand-scale cinematic adaptation (Demo Entry).', true, 8.5),

  // 7. OTHER REGIONAL CINEMA (20)
  m('sairat', 'Sairat', 'regional', 'Marathi', 'Romantic Drama', '2h 54m', 'UA', 'Now Showing', 300, '#8B1717', 'Love beyond boundaries.', 'Two young hearts defy rigid social divides in rural Maharashtra.', false, 8.3),
  m('natarang', 'Natarang', 'regional', 'Marathi', 'Musical Drama', '2h 15m', 'UA', 'Now Showing', 290, '#9C7135', 'Art above all.', 'A passionate laborer risks everything to form a folk theatre troupe.', false, 8.4),
  m('fandry', 'Fandry', 'regional', 'Marathi', 'Drama', '1h 43m', 'U', 'Now Showing', 280, '#8B1717', 'A silent rebellion.', 'A teenage boy dreams of acceptance in a stratified village.', false, 8.2),
  m('killa', 'Killa', 'regional', 'Marathi', 'Drama', '1h 47m', 'U', 'Now Showing', 280, '#D4AF37', 'Growing up by the coast.', 'A boy adjusts to life in a scenic Konkan town after a family loss.', false, 7.9),
  m('ved-mr', 'Ved', 'regional', 'Marathi', 'Romantic Drama', '2h 28m', 'UA', 'Now Showing', 320, '#8B1717', 'Madness of love.', 'A former cricketer finds unexpected healing through quiet companionship.', true, 7.6),
  m('baipan-bhari-deva', 'Baipan Bhari Deva', 'regional', 'Marathi', 'Family Drama', '2h 17m', 'U', 'Now Showing', 310, '#D4AF37', 'Six sisters, one stage.', 'Six estranged sisters reunite for a traditional Mangala Gaur competition.', true, 8.1),
  m('carry-on-jatta-3', 'Carry On Jatta 3', 'regional', 'Punjabi', 'Comedy', '2h 18m', 'U', 'Now Showing', 310, '#D4AF37', 'Chaos multiplied.', 'A web of hilarious misunderstandings spirals at a family wedding.', true, 7.4),
  m('jatt-juliet-3', 'Jatt & Juliet 3', 'regional', 'Punjabi', 'Romantic Comedy', '2h 16m', 'U', 'Now Showing', 330, '#9C7135', 'Double trouble.', 'Two spirited police officers clash and spark romance on an overseas mission.', true, 7.5),
  m('chal-mera-putt', 'Chal Mera Putt', 'regional', 'Punjabi', 'Comedy Drama', '2h 04m', 'U', 'Now Showing', 300, '#9C7135', 'Dreams in a foreign land.', 'Immigrants in Birmingham share laughter and resilience while chasing citizenship.', false, 8.0),
  m('qismat', 'Qismat', 'regional', 'Punjabi', 'Romantic Drama', '2h 18m', 'U', 'Now Showing', 300, '#8B1717', 'Written by fate.', 'A carefree young man falls deeply in love while studying in Chandigarh.', false, 8.0),
  m('angrej', 'Angrej', 'regional', 'Punjabi', 'Period Romance', '2h 23m', 'U', 'Now Showing', 300, '#D4AF37', 'Pre-partition Punjab.', 'A charming tale of love and tradition set in 1945 Punjab.', false, 8.4),
  m('pather-panchali', 'Pather Panchali (Restored)', 'regional', 'Bengali', 'Classic Drama', '2h 05m', 'U', 'Now Showing', 290, '#9C7135', 'Song of the little road.', 'A restored 4K presentation of Satyajit Ray’s timeless masterpiece.', false, 8.6),
  m('charulata', 'Charulata (Restored)', 'regional', 'Bengali', 'Classic Drama', '1h 57m', 'U', 'Now Showing', 290, '#D4AF37', 'The lonely wife.', 'A poignant portrait of intellect, longing, and artistry.', false, 8.3),
  m('bohurupee', 'Bohurupee', 'regional', 'Bengali', 'Crime Thriller', '2h 24m', 'UA', 'Now Showing', 330, '#8B1717', 'Master of disguise.', 'A brilliant bank robber and a determined inspector play a cat-and-mouse game.', true, 8.0),
  m('khadaan', 'Khadaan', 'regional', 'Bengali', 'Action Drama', '2h 18m', 'UA', 'Now Showing', 340, '#8B1717', 'Power beneath the mines.', 'A coal-belt empire sparks a generational battle for control.', true, 7.8),
  m('chhello-show', 'Chhello Show', 'regional', 'Gujarati', 'Coming-of-Age', '1h 50m', 'U', 'Now Showing', 300, '#D4AF37', 'Magic of celluloid.', 'A nine-year-old boy in rural Gujarat falls in love with cinema projection.', false, 7.9),
  m('chaal-jeevi-laiye', 'Chaal Jeevi Laiye', 'regional', 'Gujarati', 'Road Drama', '2h 16m', 'U', 'Now Showing', 300, '#9C7135', 'Live before it’s late.', 'A workaholic son takes his father on an unforgettable Himalayan journey.', false, 8.4),
  m('vash-gu', 'Vash', 'regional', 'Gujarati', 'Psychological Thriller', '1h 54m', 'A', 'Now Showing', 320, '#8B1717', 'Under his spell.', 'A family vacation turns into a chilling fight for free will.', true, 8.1),
  m('daman-od', 'Daman', 'regional', 'Odia', 'Medical Drama', '2h 01m', 'U', 'Now Showing', 290, '#9C7135', 'Courage in remote hills.', 'A young doctor battles malaria across isolated tribal villages.', false, 8.2),
  m('hellaro', 'Hellaro', 'regional', 'Gujarati', 'Period Drama', '2h 01m', 'U', 'Coming Soon', 300, '#D4AF37', 'Rhythm of freedom.', 'Special upcoming festival showcase in luxury sound (Demo Entry).', true, 8.3),
];

/**
 * Structured Movie-Theatre Showings Relationship.
 * Each movie is mapped to a realistic subset of theatres per city (not every theatre).
 */
export const MOCK_MOVIE_THEATRE_SHOWINGS = [];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

MOCK_MOVIES.forEach((mv, mIdx) => {
  if (mv.availabilityStatus === 'Coming Soon') return;

  MOCK_CITIES.forEach((city) => {
    const cityTheatres = city.theatres;
    if (!cityTheatres.length) return;

    // Ensure flagship recent/popular films play in more theatres, while others play in a curated subset
    cityTheatres.forEach((th, tIdx) => {
      const seed = hashString(`${mv.movieId}:${th.theatreId}`);
      const isBengaluruFlagship = city.cityId === 'bengaluru' && (mv.movieId === 'kantara' || mv.movieId === 'kgf-2' || mv.movieId === 'interstellar' || mv.movieId === 'rrr');
      const include = isBengaluruFlagship ? tIdx < 6 : (seed % 10) < (mv.isRecent ? 7 : 5) || (tIdx === mIdx % cityTheatres.length);

      if (include) {
        MOCK_MOVIE_THEATRE_SHOWINGS.push({
          movieId: mv.movieId,
          theatreId: th.theatreId,
          availableDates: MOCK_DATES,
          showtimes: SHOWTIME_TEMPLATES[(mIdx + tIdx) % SHOWTIME_TEMPLATES.length],
          screenNumber: `Screen ${((seed % th.numberOfScreens) + 1)}`,
        });
      }
    });
  });
});

export const INITIAL_LOCKED_SEATS = ['B4', 'B5', 'D7'];
export const INITIAL_BOOKED_SEATS = ['C3', 'C4', 'C5', 'E6', 'E7'];

export const MOCK_BOOKINGS = [
  {
    bookingId: 'CV-2026-8841',
    movieId: 'kantara',
    movieTitle: 'Kantara',
    movieRating: 8.2,
    ratingSource: 'Demonstration Rating',
    city: 'Bengaluru',
    theatreName: 'CineVault Grand Cinemas',
    theatreLocation: 'Yelahanka, Bengaluru',
    hall: 'CineVault Grand Cinemas – Yelahanka',
    screenNumber: 'Screen 2',
    bookingDate: '20 Dec 2026, 10:15 AM',
    showDate: 'Today, 20 Dec',
    date: 'Today, 20 Dec',
    format: 'IMAX 3D',
    seats: ['D5', 'D6'],
    ticketCount: 2,
    showtime: '07:30 PM',
    totalAmount: 765,
    status: 'Confirmed',
    lockProtocol: 'Strict 2PL (Committed)',
  },
  {
    bookingId: 'CV-2026-7410',
    movieId: 'interstellar',
    movieTitle: 'Interstellar',
    movieRating: 8.7,
    ratingSource: 'Demonstration Rating',
    city: 'Bengaluru',
    theatreName: 'Metro Gold Cinemas',
    theatreLocation: 'MG Road, Bengaluru',
    hall: 'Metro Gold Cinemas – MG Road',
    screenNumber: 'Screen 1',
    bookingDate: '12 Dec 2026, 04:20 PM',
    showDate: '14 Dec 2026',
    date: '14 Dec 2026',
    format: 'IMAX 3D',
    seats: ['E4', 'E5'],
    ticketCount: 2,
    showtime: '06:30 PM',
    totalAmount: 1045,
    status: 'Completed',
    lockProtocol: 'Strict 2PL (Completed)',
  },
  {
    bookingId: 'CV-2026-6902',
    movieId: 'rrr',
    movieTitle: 'RRR',
    movieRating: 8.0,
    ratingSource: 'Demonstration Rating',
    city: 'Hyderabad',
    theatreName: 'Deccan Grand Cinemas',
    theatreLocation: 'Banjara Hills, Hyderabad',
    hall: 'Deccan Grand Cinemas – Banjara Hills',
    screenNumber: 'Screen 3',
    bookingDate: '10 Dec 2026, 11:05 AM',
    showDate: '11 Dec 2026',
    date: '11 Dec 2026',
    format: 'Dolby Atmos',
    seats: ['C7'],
    ticketCount: 1,
    showtime: '04:30 PM',
    totalAmount: 495,
    status: 'Cancelled',
    cancelledAt: '10 Dec 2026, 02:30 PM',
    lockProtocol: 'Strict 2PL (Released)',
  },
];
