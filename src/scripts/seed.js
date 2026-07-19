require('dotenv').config();
const mongoose = require('mongoose');
const Destination = require('../models/Destination');

const destinations = [
  {
    name: 'Kyoto, Japan',
    description: 'Ancient temples, geisha districts, and breathtaking cherry blossoms.',
    longDescription:
      'Kyoto, once the imperial capital of Japan, is a city where ancient tradition meets serene beauty. Walk through thousands of vibrant torii gates at Fushimi Inari, explore the golden pavilion of Kinkaku-ji, and wander the atmospheric streets of Gion where geisha still practice their arts. The city bursts with colour during cherry blossom season and blazes with autumn foliage in November.',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop',
    rating: 4.9,
    reviews: 12840,
    category: 'Cultural',
    country: 'Japan',
    bestTimeToVisit: 'March–May (cherry blossoms), October–November (autumn foliage)',
    estimatedDailyBudget: '$80–$150',
    highlights: ['Fushimi Inari Shrine', 'Arashiyama Bamboo Grove', 'Kinkaku-ji Temple', 'Gion District', 'Nishiki Market'],
  },
  {
    name: 'Santorini, Greece',
    description: 'Iconic white-washed cliffs, volcanic beaches, and world-class sunsets.',
    longDescription:
      'Santorini is the jewel of the Aegean — a crescent-shaped island born from a volcanic caldera. The famous blue-domed churches and white-washed buildings of Oia perch dramatically above the sea. Explore black sand beaches at Perissa, taste local fava and tomato keftedes, and watch the legendary Santorini sunset from a cliffside terrace with a glass of Assyrtiko wine.',
    image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&auto=format&fit=crop',
    rating: 4.8,
    reviews: 9320,
    category: 'Romantic',
    country: 'Greece',
    bestTimeToVisit: 'April–June, September–October',
    estimatedDailyBudget: '$120–$250',
    highlights: ['Oia Sunset', 'Caldera Views', 'Perissa Black Sand Beach', 'Akrotiri Archaeological Site', 'Wine Tasting'],
  },
  {
    name: 'Bali, Indonesia',
    description: 'Lush rice terraces, vibrant temples, and a rich spiritual culture.',
    longDescription:
      `Bali is the Island of the Gods — a place where spirituality, nature, and warmth of the Balinese people combine into an unforgettable experience. Explore the emerald rice terraces of Tegalalang, catch a Kecak fire dance at Uluwatu Temple at sunset, surf the legendary breaks of Canggu, or find inner peace in Ubud's yoga studios and healing centres.`,
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&auto=format&fit=crop',
    rating: 4.7,
    reviews: 18200,
    category: 'Tropical',
    country: 'Indonesia',
    bestTimeToVisit: 'April–October (dry season)',
    estimatedDailyBudget: '$40–$100',
    highlights: ['Tegalalang Rice Terraces', 'Uluwatu Temple', 'Ubud Sacred Monkey Forest', 'Mount Batur Sunrise Trek', 'Seminyak Beach'],
  },
  {
    name: 'Machu Picchu, Peru',
    description: 'The lost city of the Incas, perched high in the Andes mountains.',
    longDescription:
      'Machu Picchu is one of the most awe-inspiring archaeological sites on earth. Built by the Inca Empire in the 15th century and rediscovered in 1911, this citadel sits at 2,430 metres above sea level, hidden in the clouds of the Peruvian Andes. Hike the legendary Inca Trail, explore the Sun Gate, or arrive dramatically by the winding train from Cusco.',
    image: 'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800&auto=format&fit=crop',
    rating: 4.9,
    reviews: 14500,
    category: 'Historical',
    country: 'Peru',
    bestTimeToVisit: 'May–September (dry season)',
    estimatedDailyBudget: '$60–$130',
    highlights: ['Inca Trail Trek', 'Sun Gate (Inti Punku)', 'Huayna Picchu Hike', 'Cusco Old Town', 'Sacred Valley'],
  },
  {
    name: 'Patagonia, Argentina',
    description: 'Dramatic glaciers, jagged peaks, and untamed wilderness at the end of the world.',
    longDescription:
      'Patagonia is a land of superlatives — vast steppe, colossal glaciers, and the iconic granite towers of Torres del Paine. Trek through Parque Nacional Los Glaciares to witness the roar of calving icebergs at Perito Moreno. Camp under a sky ablaze with stars with no light pollution for hundreds of kilometres. This is adventure travel at its most raw and magnificent.',
    image: 'https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=800&auto=format&fit=crop',
    rating: 4.8,
    reviews: 6700,
    category: 'Adventure',
    country: 'Argentina',
    bestTimeToVisit: 'November–March (summer)',
    estimatedDailyBudget: '$70–$160',
    highlights: ['Perito Moreno Glacier', 'Torres del Paine', 'El Chaltén Trekking', 'Ushuaia "End of the World"', 'Estancia Life'],
  },
  {
    name: 'Amalfi Coast, Italy',
    description: 'Colourful clifftop villages, crystal-clear waters, and legendary Italian cuisine.',
    longDescription:
      `The Amalfi Coast is a 50-kilometre stretch of drama and beauty along southern Italy's Sorrentine Peninsula, a UNESCO World Heritage Site. Pastel-hued villages cling to cliff faces above impossibly blue waters. Savour fresh limoncello in Ravello, wander Positano's boutique-lined streets, swim in hidden sea grottos, and eat the freshest seafood pasta you'll ever taste.`,
    image: 'https://images.unsplash.com/photo-1533606688076-b6683a5f59f1?w=800&auto=format&fit=crop',
    rating: 4.7,
    reviews: 11200,
    category: 'Romantic',
    country: 'Italy',
    bestTimeToVisit: 'May–June, September–October',
    estimatedDailyBudget: '$130–$280',
    highlights: ['Positano Village', 'Path of the Gods Hike', 'Ravello Gardens', 'Boat Tour to Grotto', 'Fresh Limoncello'],
  },
  {
    name: 'Serengeti, Tanzania',
    description: 'Witness the greatest wildlife spectacle on earth — the Great Migration.',
    longDescription:
      'The Serengeti is the crown jewel of African safari destinations. Each year, over 1.5 million wildebeest and hundreds of thousands of zebra thunder across the plains in the Great Migration — an ancient cycle of life and death. Stay in a luxury tented camp under an infinite African sky, watch lion prides at dawn, and encounter elephant families at the watering hole.',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&auto=format&fit=crop',
    rating: 4.9,
    reviews: 7800,
    category: 'Nature',
    country: 'Tanzania',
    bestTimeToVisit: 'June–October (dry season and Great Migration)',
    estimatedDailyBudget: '$300–$700',
    highlights: ['Great Migration', 'Big Five Safari', 'Ngorongoro Crater', 'Hot Air Balloon Safari', 'Maasai Village Visit'],
  },
  {
    name: 'New York City, USA',
    description: 'The city that never sleeps — culture, cuisine, and iconic skylines.',
    longDescription:
      'New York City pulses with an energy unlike anywhere else on earth. Walk across the Brooklyn Bridge at sunrise, stroll through Central Park in autumn foliage, stand atop the Empire State Building as the city lights up below, catch a Broadway show, and eat your way through diverse neighbourhoods from Chinatown to Little Italy to the Michelin-starred restaurants of Manhattan.',
    image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&auto=format&fit=crop',
    rating: 4.6,
    reviews: 25600,
    category: 'Urban',
    country: 'United States',
    bestTimeToVisit: 'April–June, September–November',
    estimatedDailyBudget: '$150–$350',
    highlights: ['Central Park', 'Brooklyn Bridge', 'Metropolitan Museum of Art', 'High Line', 'Broadway Show'],
  },
];

const seedDestinations = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    let upserted = 0;
    for (const dest of destinations) {
      await Destination.findOneAndUpdate({ name: dest.name }, dest, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
      upserted++;
      console.log(`  ✓ Upserted: ${dest.name}`);
    }

    console.log(`\n🌍 Seed complete — ${upserted} destinations upserted.`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seedDestinations();
