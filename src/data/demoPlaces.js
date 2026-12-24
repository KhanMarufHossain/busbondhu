/**
 * Demo place fixtures for BusBondhu frontend prototype.
 * Coordinates and names are illustrative search fixtures — not verified bus stops.
 */
export const DEMO_DATA_NOTICE =
  'Sample places for prototype search only. Not a verified stop directory.'

export const demoPlaces = [
  {
    id: 'mirpur-10',
    displayName: 'Mirpur 10',
    aliases: ['mirpur 10', 'mirpur ten', 'mirpur dosh'],
    area: 'Mirpur',
    type: 'area',
    coordinates: [23.8067, 90.3686],
  },
  {
    id: 'farmgate',
    displayName: 'Farmgate',
    aliases: ['farmgate', 'farm gate'],
    area: 'Tejgaon',
    type: 'interchange',
    coordinates: [23.757, 90.3902],
  },
  {
    id: 'mohakhali',
    displayName: 'Mohakhali',
    aliases: ['mohakhali', 'mohakhali bus terminal'],
    area: 'Mohakhali',
    type: 'interchange',
    coordinates: [23.777, 90.405],
  },
  {
    id: 'motijheel',
    displayName: 'Motijheel',
    aliases: ['motijheel', 'motijheel shapla chattar', 'মতিঝিল', 'শাপলা চত্বর'],
    area: 'Motijheel',
    type: 'interchange',
    coordinates: [23.733, 90.4172],
  },
  {
    id: 'kuril',
    displayName: 'Kuril',
    aliases: ['kuril', 'kuril flyover'],
    area: 'Kuril',
    type: 'interchange',
    coordinates: [23.8205, 90.4218],
  },
  {
    id: 'nsu',
    displayName: 'NSU',
    aliases: ['nsu', 'north south university'],
    area: 'Bashundhara',
    type: 'campus',
    coordinates: [23.8151, 90.4255],
  },
  {
    id: 'bashundhara',
    displayName: 'Bashundhara',
    aliases: ['bashundhara', 'bashundhara r/a'],
    area: 'Bashundhara',
    type: 'area',
    coordinates: [23.813, 90.424],
  },
  {
    id: 'jamuna-future-park',
    displayName: 'Jamuna Future Park',
    aliases: ['jamuna future park', 'jamuna', 'jfp'],
    area: 'Kuril',
    type: 'landmark',
    coordinates: [23.822, 90.4245],
  },
  {
    id: 'gulshan-1',
    displayName: 'Gulshan 1',
    aliases: ['gulshan 1', 'gulshan one'],
    area: 'Gulshan',
    type: 'area',
    coordinates: [23.7806, 90.4167],
  },
  {
    id: 'banani',
    displayName: 'Banani',
    aliases: ['banani', 'banani 11'],
    area: 'Banani',
    type: 'area',
    coordinates: [23.7937, 90.4066],
  },
  {
    id: 'uttara',
    displayName: 'Uttara',
    aliases: ['uttara', 'uttara sector 7'],
    area: 'Uttara',
    type: 'area',
    coordinates: [23.875, 90.379],
  },
]

export const demoPlacesById = Object.fromEntries(
  demoPlaces.map((place) => [place.id, place]),
)
