// Pixie & Port — Illustrative Planning Data (Sample 2026-2027 Sailings)
// All flight prices, schedules, and cruise fares are sample estimates for trip planning.

const ORIGIN_AIRPORTS = [
  { code: 'ORD', city: 'Chicago', name: "O'Hare Intl", region: 'Midwest', fareFactor: 1.0, flightMinsMCO: 165, flightMinsFLL: 185, flightMinsYVR: 265, flightMinsBCN: 530, flightMinsSIN: 1120 },
  { code: 'JFK', city: 'New York', name: 'John F. Kennedy Intl', region: 'Northeast', fareFactor: 0.95, flightMinsMCO: 165, flightMinsFLL: 185, flightMinsYVR: 350, flightMinsBCN: 465, flightMinsSIN: 1110 },
  { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles Intl', region: 'West', fareFactor: 1.15, flightMinsMCO: 295, flightMinsFLL: 310, flightMinsYVR: 175, flightMinsBCN: 685, flightMinsSIN: 1030 },
  { code: 'ATL', city: 'Atlanta', name: 'Hartsfield-Jackson Intl', region: 'South', fareFactor: 0.85, flightMinsMCO: 95, flightMinsFLL: 115, flightMinsYVR: 315, flightMinsBCN: 520, flightMinsSIN: 1185 },
  { code: 'DFW', city: 'Dallas', name: 'Dallas/Fort Worth Intl', region: 'South', fareFactor: 0.98, flightMinsMCO: 160, flightMinsFLL: 180, flightMinsYVR: 255, flightMinsBCN: 575, flightMinsSIN: 1150 },
  { code: 'BOS', city: 'Boston', name: 'Logan Intl', region: 'Northeast', fareFactor: 1.02, flightMinsMCO: 190, flightMinsFLL: 205, flightMinsYVR: 360, flightMinsBCN: 445, flightMinsSIN: 1140 },
  { code: 'SEA', city: 'Seattle', name: 'Seattle-Tacoma Intl', region: 'West', fareFactor: 1.12, flightMinsMCO: 335, flightMinsFLL: 345, flightMinsYVR: 60, flightMinsBCN: 640, flightMinsSIN: 980 },
  { code: 'DEN', city: 'Denver', name: 'Denver Intl', region: 'Mountain', fareFactor: 1.04, flightMinsMCO: 225, flightMinsFLL: 245, flightMinsYVR: 185, flightMinsBCN: 590, flightMinsSIN: 1090 }
];

const HOMEPORT_INFO = {
  MCO: {
    airportCode: 'MCO',
    airportName: 'Orlando International Airport',
    portName: 'Port Canaveral (Terminal 8)',
    transferMins: 50,
    transferLabel: '45–55 min drive via SR-528',
    baggageMins: 40,
    portCheckInMins: 35,
    earliestSafeReturn: '11:30',
    idealReturnAfter: '12:30',
    transfers: [
      { mode: 'Disney Ground Transportation', est: '$90 round-trip / guest', note: 'Direct motorcoach from MCO; luggage tags handled smoothly for eligible hotels.' },
      { mode: 'Rideshare / Private Car', est: '$110–$170 each way / group', note: 'Fastest door-to-terminal option for families of 3+.' },
      { mode: 'One-Way Rental Car', est: '$65–$110 each way', note: 'Drop off near Cape Canaveral with free port shuttle.' }
    ]
  },
  FLL: {
    airportCode: 'FLL',
    airportName: 'Fort Lauderdale-Hollywood Intl',
    portName: 'Port Everglades (Terminal 4)',
    transferMins: 15,
    transferLabel: '10–15 min drive from terminal',
    baggageMins: 35,
    portCheckInMins: 35,
    earliestSafeReturn: '10:30',
    idealReturnAfter: '11:30',
    transfers: [
      { mode: 'Rideshare / Taxi', est: '$25–$40 each way / group', note: 'Fastest and easiest — port is practically next to the airport.' },
      { mode: 'Disney Ground Transportation', est: '$50–$60 round-trip / guest', note: 'Scheduled coach transfers from FLL and select partner hotels.' },
      { mode: 'Hotel Shuttle', est: 'Free–$20 / guest', note: 'Many Dania Beach & 17th St hotels offer morning port shuttles.' }
    ]
  },
  YVR: {
    airportCode: 'YVR',
    airportName: 'Vancouver International Airport',
    portName: 'Canada Place Cruise Terminal',
    transferMins: 35,
    transferLabel: '25–35 min via SkyTrain or car',
    baggageMins: 50, // includes customs
    portCheckInMins: 45,
    earliestSafeReturn: '11:45',
    idealReturnAfter: '13:00',
    transfers: [
      { mode: 'Canada Line SkyTrain', est: '$7 CAD / guest', note: 'Walk straight from Waterfront Station to Canada Place in 5 minutes.' },
      { mode: 'Taxi / Rideshare', est: '$40–$55 CAD each way / group', note: 'Easy with large winter/rain luggage for Alaska.' },
      { mode: 'Disney Ground Transportation', est: 'Est. $70 round-trip / guest', note: 'Direct coach from YVR or downtown partner hotels.' }
    ]
  },
  BCN: {
    airportCode: 'BCN',
    airportName: 'Barcelona-El Prat Airport',
    portName: 'Port of Barcelona (Moll Adossat)',
    transferMins: 25,
    transferLabel: '20–30 min by taxi or transfer',
    baggageMins: 55, // international arrival
    portCheckInMins: 45,
    earliestSafeReturn: '12:00',
    idealReturnAfter: '13:30',
    transfers: [
      { mode: 'Official Port Taxi', est: '€40–€50 each way / car', note: 'Fixed-style meter with cruise port surcharge, very reliable.' },
      { mode: 'Private Pre-Booked Van', est: '€65–€95 each way / group', note: 'Driver meets you in arrivals — ideal after an overnight flight.' },
      { mode: 'Disney Ground Transportation', est: 'Est. $80 round-trip / guest', note: 'Available between BCN and select Barcelona partner hotels.' }
    ]
  },
  SIN: {
    airportCode: 'SIN',
    airportName: 'Singapore Changi Airport',
    portName: 'Marina Bay Cruise Centre Singapore',
    transferMins: 22,
    transferLabel: '20–25 min taxi / Grab from Changi',
    baggageMins: 50,
    portCheckInMins: 40,
    earliestSafeReturn: '12:00',
    idealReturnAfter: '14:00',
    transfers: [
      { mode: 'Grab / Official Taxi', est: 'S$22–S$35 each way / car', note: 'Fast, spotless, air-conditioned ride directly to the terminal drop-off.' },
      { mode: 'MRT Subway (NS Line)', est: 'S$2.50 / guest', note: 'Connects directly to Marina South Pier station steps from the cruise terminal.' },
      { mode: 'Private Family Van', est: 'S$55–S$80 each way / group', note: 'Best for families flying long-haul with multiple checked bags.' }
    ]
  }
};

const ACTIVITY_CATEGORIES = [
  'All',
  'Beach & Water',
  'Culture & Tours',
  'Thrill & Adventure',
  'Food & Drink',
  'Family & Kids',
  'Adults Only',
  'Disney Magic',
  'Ship Activities'
];

const PORT_GUIDES = {
  'embark-mco': {
    id: 'embark-mco',
    name: 'Port Canaveral, Florida',
    subtitle: 'Embarkation Day',
    dockType: 'Homeport',
    tip: 'If flying in the morning of sailing, aim to land before 11:00 AM. Better yet, fly in the day before and stay at the Hyatt Regency MCO or near Cocoa Beach.',
    activities: [
      {
        id: 'mco-boarding',
        title: 'Terminal Boarding & Character Welcome',
        category: 'Disney Magic',
        duration: '1–2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Check in during your Port Arrival Time, walk through the iconic Mickey ears tunnel, and hear your family name announced inside the Grand Hall.'
      },
      {
        id: 'mco-lunch',
        title: 'Embarkation Lunch & Pool Deck Sail-Away',
        category: 'Family & Kids',
        duration: '2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Grab lunch on the pool deck or sit-down dining room right after boarding, then snag a spot early for the deck party as you sail past the jetty.'
      },
      {
        id: 'mco-kennedy',
        title: 'Kennedy Space Center Visitor Complex (Pre-Cruise)',
        category: 'Culture & Tours',
        duration: '4–5 hrs',
        pricePerPerson: 75,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Just 20 minutes from Port Canaveral — incredible if you fly in a day early and want a bucket-list morning before boarding.'
      },
      {
        id: 'mco-cocoa',
        title: 'Cocoa Beach Sunset & Dinner (Night Before)',
        category: 'Food & Drink',
        duration: '2–3 hrs',
        pricePerPerson: 45,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Relaxed boardwalk stroll at Cocoa Beach Pier with fresh seafood and ocean breezes to kick off vacation stress-free.'
      },
      {
        id: 'mco-spa',
        title: 'Senses Spa Open House & Day Pass Tour',
        category: 'Adults Only',
        duration: '45 min',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '18+',
        highlight: false,
        description: 'Tour the Rainforest Room heated loungers and hydrotherapy tubs on embarkation afternoon before spots fill up.'
      }
    ]
  },
  'embark-fll': {
    id: 'embark-fll',
    name: 'Fort Lauderdale, Florida',
    subtitle: 'Port Everglades · Embarkation',
    dockType: 'Homeport',
    tip: 'FLL is only ~15 minutes from Port Everglades — one of the easiest cruise airports in the U.S., though flying in the day before still protects against weather delays.',
    activities: [
      {
        id: 'fll-boarding',
        title: 'Terminal 4 Express Boarding & Grand Hall Reveal',
        category: 'Disney Magic',
        duration: '1–2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Snap embarkation photos, explore the atrium before crowds peak, and drop kids at the Oceaneer Club Open House.'
      },
      {
        id: 'fll-lasolas',
        title: 'Las Olas Boulevard Stroll & Brunch (Pre-Cruise)',
        category: 'Food & Drink',
        duration: '2 hrs',
        pricePerPerson: 40,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Shaded sidewalk cafes, boutiques, and canal views 10 minutes from the port — ideal for a morning-of treat when you fly in the day prior.'
      },
      {
        id: 'fll-watertaxi',
        title: 'Fort Lauderdale Water Taxi Canal Loop',
        category: 'Culture & Tours',
        duration: '2 hrs',
        pricePerPerson: 35,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Hop-on, hop-off boat ride past Mega Yachts and historic mansions along the "Venice of America" (great afternoon before embarkation).'
      },
      {
        id: 'fll-sailaway',
        title: 'Deck 11 Sail-Away Party & Ice Cream Bar',
        category: 'Family & Kids',
        duration: '1.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Grab soft-serve, wave at beachgoers along the Port Everglades channel, and kick off the sailing with music and characters.'
      }
    ]
  },
  'embark-yvr': {
    id: 'embark-yvr',
    name: 'Vancouver, British Columbia',
    subtitle: 'Canada Place · Embarkation',
    dockType: 'Homeport',
    tip: 'Passport required for U.S.–Canada border & Alaska cruising. Give yourself an extra day in Vancouver to adjust to Pacific time and see Stanley Park.',
    activities: [
      {
        id: 'yvr-stanley',
        title: 'Stanley Park Seawall Bike Ride (Pre-Cruise)',
        category: 'Thrill & Adventure',
        duration: '2–3 hrs',
        pricePerPerson: 25,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'Flat scenic loop hugging the harbor with skyline and mountain views, minutes from Canada Place.'
      },
      {
        id: 'yvr-granville',
        title: 'Granville Island Public Market Tasting',
        category: 'Food & Drink',
        duration: '2 hrs',
        pricePerPerson: 45,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Sample artisan pastries, smoked salmon, and local coffee under the covered market roof.'
      },
      {
        id: 'yvr-lionsgate',
        title: 'Sail Under the Lions Gate Bridge',
        category: 'Disney Magic',
        duration: '1 hr',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Head to the top deck at departure as the ship glides smoothly beneath the iconic suspension bridge with mountains ahead.'
      },
      {
        id: 'yvr-flyover',
        title: 'FlyOver Canada at Canada Place',
        category: 'Family & Kids',
        duration: '45 min',
        pricePerPerson: 34,
        priceTier: '$',
        ages: '4+',
        highlight: false,
        description: 'Soarin’-style flying theater right on the cruise pier — great to kill an hour before your Port Arrival Time.'
      }
    ]
  },
  'embark-bcn': {
    id: 'embark-bcn',
    name: 'Barcelona, Spain',
    subtitle: 'Port of Barcelona · Embarkation',
    dockType: 'Homeport',
    tip: 'Strongly recommend flying in 2 days early to beat jet lag and avoid missing the ship on a transatlantic connection.',
    activities: [
      {
        id: 'bcn-sagrada',
        title: 'Sagrada Família Guided Morning Entry (Pre-Cruise)',
        category: 'Culture & Tours',
        duration: '2 hrs',
        pricePerPerson: 55,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Book timed tickets well ahead to see Gaudí’s breathtaking stained glass glowing in the morning sun.'
      },
      {
        id: 'bcn-boqueria',
        title: 'La Boqueria Market & Tapas Walk',
        category: 'Food & Drink',
        duration: '2 hrs',
        pricePerPerson: 50,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Fresh jamón, fruit cups, empanadas, and churros along Las Ramblas.'
      },
      {
        id: 'bcn-gothic',
        title: 'Gothic Quarter Walking Exploration',
        category: 'Culture & Tours',
        duration: '2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Self-guided stroll through medieval plazas, hidden courtyards, and gelato stops.'
      },
      {
        id: 'bcn-sailaway',
        title: 'Mediterranean Deck Sail-Away Toast',
        category: 'Adults Only',
        duration: '1 hr',
        pricePerPerson: 18,
        priceTier: '$',
        ages: '21+',
        highlight: false,
        description: 'Watch Barcelona’s skyline and Montjuïc fade into golden light from the upper open deck.'
      }
    ]
  },
  'nassau': {
    id: 'nassau',
    name: 'Nassau, Bahamas',
    subtitle: 'New Providence Island',
    dockType: 'Docked',
    tip: 'The newly renovated Nassau Cruise Port is super walkable — great day to either splurge on a resort waterpark OR stay onboard to enjoy a quieter ship!',
    activities: [
      {
        id: 'nas-atlantis',
        title: 'Atlantis Aquaventure Waterpark Day Pass',
        category: 'Thrill & Adventure',
        duration: '5–6 hrs',
        pricePerPerson: 215,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Iconic Mayan Temple slides, rapid river, aquarium tunnels, and sprawling pools on Paradise Island.'
      },
      {
        id: 'nas-blue-lagoon',
        title: 'Blue Lagoon Island Beach Day & Dolphin Encounter',
        category: 'Beach & Water',
        duration: '4.5 hrs',
        pricePerPerson: 119,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Calm turquoise lagoon with shallow water perfect for younger kids, hammocks, and optional marine animal encounters.'
      },
      {
        id: 'nas-baha-bay',
        title: 'Baha Bay Luxury Waterpark at Baha Mar',
        category: 'Family & Kids',
        duration: '5 hrs',
        pricePerPerson: 175,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Newer beachfront waterpark with a lazy river, wave pool, and splash areas right along Cable Beach.'
      },
      {
        id: 'nas-food-walk',
        title: 'Downtown Nassau Rum & Conch Tasting Tour',
        category: 'Adults Only',
        duration: '2.5 hrs',
        pricePerPerson: 79,
        priceTier: '$$',
        ages: '18+',
        highlight: false,
        description: 'Walk past Queen’s Staircase and historic pastel streets while sampling conch fritters, rum cake, and local dishes.'
      },
      {
        id: 'nas-pirates',
        title: 'Pirates of Nassau Museum & Straw Market',
        category: 'Culture & Tours',
        duration: '2 hrs',
        pricePerPerson: 22,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Short, budget-friendly walk from the pier into an interactive pirate replica ship and local crafts market.'
      },
      {
        id: 'nas-stay-onboard',
        title: 'Stay Onboard: Quiet Water Slide & Pool Morning',
        category: 'Ship Activities',
        duration: '3 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Skip the crowds ashore and ride the ship’s signature water coaster with short lines while most guests are off the ship.'
      }
    ]
  },
  'castaway-cay': {
    id: 'castaway-cay',
    name: 'Disney Castaway Cay',
    subtitle: 'Private Island · The Bahamas',
    dockType: 'Docked',
    tip: 'Your Key to the World card works everywhere ashore, and Cookie’s BBQ lunch, beach chairs, umbrellas, and trams are all included!',
    activities: [
      {
        id: 'cc-5k',
        title: 'Castaway Cay 5K (Self-Paced)',
        category: 'Thrill & Adventure',
        duration: '45–60 min',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '10+',
        highlight: true,
        description: 'Run or walk the flat paved loop past the old airstrip and observation tower; pick up a complimentary keepsake medal at the Bike Rental hut.'
      },
      {
        id: 'cc-snorkel',
        title: 'Snorkel Lagoon Underwater Trail',
        category: 'Beach & Water',
        duration: '2 hrs',
        pricePerPerson: 38,
        priceTier: '$',
        ages: '5+',
        highlight: true,
        description: 'Spot colorful fish plus hidden sunken Disney treasures — bring your own mask to do it for free!'
      },
      {
        id: 'cc-serenity',
        title: 'Serenity Bay Adults-Only Beach & BBQ',
        category: 'Adults Only',
        duration: '3–4 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '18+',
        highlight: true,
        description: 'Take the back tram to a peaceful stretch of powder-soft sand with steak/mahi lunch, hammocks, and shaded cabanas.'
      },
      {
        id: 'cc-bikes',
        title: 'Island Bicycle Loop & Observation Tower',
        category: 'Family & Kids',
        duration: '1 hr',
        pricePerPerson: 16,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Easy flat bike paths through palm groves with child seats and training-wheel bikes available.'
      },
      {
        id: 'cc-stingray',
        title: 'Castaway Ray’s Stingray Adventure',
        category: 'Family & Kids',
        duration: '1 hr',
        pricePerPerson: 59,
        priceTier: '$$',
        ages: '5+',
        highlight: false,
        description: 'Feed and gently pet gentle southern stingrays in a shallow fenced lagoon area with marine guides.'
      },
      {
        id: 'cc-parasail',
        title: 'Parasailing Over the Turquoise Cove',
        category: 'Thrill & Adventure',
        duration: '1 hr',
        pricePerPerson: 135,
        priceTier: '$$$',
        ages: '8+',
        highlight: false,
        description: 'Soar above the entire island and get sweeping aerial views of your docked ship.'
      },
      {
        id: 'cc-characters',
        title: 'Tropical Outfit Character Greetings & Cookie’s BBQ',
        category: 'Disney Magic',
        duration: '2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Meet Mickey, Minnie, and friends in island attire near the gazebo, then grab complimentary ribs, burgers, and soft-serve.'
      }
    ]
  },
  'lookout-cay': {
    id: 'lookout-cay',
    name: 'Disney Lookout Cay',
    subtitle: 'Lighthouse Point · Eleuthera',
    dockType: 'Docked',
    tip: 'Walk the scenic pier (~15 min, strollers/wagons available) into a vibrant celebration of Bahamian music, Junkanoo costumes, and dramatic pink-tinted sand.',
    activities: [
      {
        id: 'lc-junkanoo',
        title: 'Rush! A Junkanoo Celebration Parade',
        category: 'Disney Magic',
        duration: '45 min',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'High-energy Bahamian brass, drums, and colorful feathered costumes parading with Mickey and friends right through the Goombay Cultural Center.'
      },
      {
        id: 'lc-beach',
        title: 'Pink-Sand Family Beach & True-True BBQ',
        category: 'Beach & Water',
        duration: '3 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Expansive Atlantic-facing shoreline with soft blush-pink sand, turquoise surf, and complimentary island lunch with Bahamian pigeon peas & rice.'
      },
      {
        id: 'lc-sebastian',
        title: 'Sebastian’s Cove Water Play Area',
        category: 'Family & Kids',
        duration: '1.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '3–10',
        highlight: false,
        description: 'Shaded island kids’ club and Little Mermaid-themed splash zone included with your cruise.'
      },
      {
        id: 'lc-nature',
        title: 'Eleuthera Nature Trail & Lighthouse Overlook',
        category: 'Culture & Tours',
        duration: '1 hr',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Easy boardwalk stroll showcasing native coastal plants, limestone cliffs, and panoramic views where ocean meets bank.'
      },
      {
        id: 'lc-serenity',
        title: 'Serenity Bay Adults-Only Retreat & Cabanas',
        category: 'Adults Only',
        duration: '3 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '18+',
        highlight: false,
        description: 'Dedicated quiet beach, private bar, and shaded dining pavilion tucked away from the family zone.'
      },
      {
        id: 'lc-kayak',
        title: 'Glass-Bottom Kayak & Snorkel Excursion',
        category: 'Thrill & Adventure',
        duration: '2 hrs',
        pricePerPerson: 95,
        priceTier: '$$',
        ages: '8+',
        highlight: false,
        description: 'Paddle along clear coastal shallows and reefs around southern Eleuthera with a local guide.'
      }
    ]
  },
  'tortola': {
    id: 'tortola',
    name: 'Tortola, British Virgin Islands',
    subtitle: 'Road Town Harbor',
    dockType: 'Docked',
    tip: 'If you’ve never been, the ferry over to Virgin Gorda’s giant granite boulders (The Baths) is the signature once-in-a-lifetime stop here.',
    activities: [
      {
        id: 'tor-baths',
        title: 'The Baths at Virgin Gorda (Ferry + Beach)',
        category: 'Thrill & Adventure',
        duration: '4.5 hrs',
        pricePerPerson: 119,
        priceTier: '$$',
        ages: '6+',
        highlight: true,
        description: 'Weave through cathedral-like sea boulders and sunbeam-lit tidal pools emerging onto Devil’s Bay beach.'
      },
      {
        id: 'tor-jost',
        title: 'Catamaran Sail to Jost Van Dyke (White Bay)',
        category: 'Beach & Water',
        duration: '5 hrs',
        pricePerPerson: 139,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Sail across crystal-blue Sir Francis Drake Channel to a postcard beach famous for calm swims and laid-back island vibes.'
      },
      {
        id: 'tor-canebag',
        title: 'Cane Garden Bay Beach Escape',
        category: 'Family & Kids',
        duration: '4 hrs',
        pricePerPerson: 59,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Scenic drive over the hillside to a crescent bay with calm water, chair rentals, and beachside grills.'
      },
      {
        id: 'tor-rum',
        title: 'Callwood Rum Distillery & Mountain Scenic Drive',
        category: 'Food & Drink',
        duration: '3 hrs',
        pricePerPerson: 65,
        priceTier: '$$',
        ages: '18+',
        highlight: false,
        description: 'Taste small-batch island rum at one of the Caribbean’s oldest distilleries with panoramic stops along Ridge Road.'
      },
      {
        id: 'tor-dolphin',
        title: 'Tortola Reef Snorkel & Island Hop',
        category: 'Beach & Water',
        duration: '3.5 hrs',
        pricePerPerson: 89,
        priceTier: '$$',
        ages: '5+',
        highlight: false,
        description: 'Easy boat hop to vibrant coral gardens with gear and floating noodles provided.'
      }
    ]
  },
  'st-thomas': {
    id: 'st-thomas',
    name: 'St. Thomas, U.S. Virgin Islands',
    subtitle: 'Charlotte Amalie',
    dockType: 'Docked',
    tip: 'U.S. territory means your cell phone works on standard domestic data! Take the ferry to St. John for untouched National Park beaches.',
    activities: [
      {
        id: 'stt-stjohn',
        title: 'St. John Trunk Bay National Park Beach & Snorkel',
        category: 'Beach & Water',
        duration: '4.5 hrs',
        pricePerPerson: 95,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Consistently ranked one of the world’s prettiest beaches, complete with a marked underwater snorkel trail.'
      },
      {
        id: 'stt-magens',
        title: 'Magens Bay Beach & Drake’s Seat Overlook',
        category: 'Family & Kids',
        duration: '3.5 hrs',
        pricePerPerson: 55,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'Gentle heart-shaped bay with glassy water, calm waves for little swimmers, and epic mountain photo stops.'
      },
      {
        id: 'stt-skyride',
        title: 'Skyride to Paradise Point & Bushwacker Tasting',
        category: 'Food & Drink',
        duration: '1.5 hrs',
        pricePerPerson: 29,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Walkable right from Havensight pier — gondola ride up 700 ft for sweeping harbor views of your cruise ship.'
      },
      {
        id: 'stt-coral',
        title: 'Coral World Ocean Park & Undersea Observatory',
        category: 'Family & Kids',
        duration: '3 hrs',
        pricePerPerson: 72,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Walk down underwater without getting wet to watch sharks, rays, and reef fish swirl around the glass tower.'
      },
      {
        id: 'stt-kayak',
        title: 'Mangrove Lagoon Kayak & Eco-Snorkel',
        category: 'Thrill & Adventure',
        duration: '3 hrs',
        pricePerPerson: 85,
        priceTier: '$$',
        ages: '6+',
        highlight: false,
        description: 'Glide past wildlife sanctuaries and mangrove tunnels with expert naturalist guides.'
      }
    ]
  },
  'cozumel': {
    id: 'cozumel',
    name: 'Cozumel, Mexico',
    subtitle: 'Riviera Maya Gateway',
    dockType: 'Docked',
    tip: 'Staying on Cozumel island itself avoids the 45-min ferry chop to the mainland, making it much easier and more relaxing with younger kids.',
    activities: [
      {
        id: 'czm-chankanaab',
        title: 'Chankanaab Beach Adventure Park & Reef Snorkel',
        category: 'Beach & Water',
        duration: '4 hrs',
        pricePerPerson: 69,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'Shore snorkel right off stone steps over crystal-clear fish, plus sea lion shows, botanical gardens, and hammocks.'
      },
      {
        id: 'czm-maya',
        title: 'Fury Catamaran Sail, Snorkel & Beach Break',
        category: 'Thrill & Adventure',
        duration: '4.5 hrs',
        pricePerPerson: 95,
        priceTier: '$$',
        ages: '5+',
        highlight: true,
        description: 'Sailing fiesta to a lively floating inflatable waterpark beach with tacos and open bar for adults.'
      },
      {
        id: 'czm-tulum',
        title: 'Ancient Tulum Clifftop Mayan Ruins',
        category: 'Culture & Tours',
        duration: '6.5 hrs',
        pricePerPerson: 135,
        priceTier: '$$$',
        ages: '6+',
        highlight: false,
        description: 'Ferry to the mainland to walk beside iconic Mayan stone temples perched dramatically above the Caribbean Sea.'
      },
      {
        id: 'czm-chocolate',
        title: 'Mayan Cacao Company Chocolate Workshop',
        category: 'Food & Drink',
        duration: '2.5 hrs',
        pricePerPerson: 65,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Hands-on grinding of roasted cacao beans to craft your own custom chocolate bars with tastings.'
      },
      {
        id: 'czm-nachi',
        title: 'All-Inclusive Quiet Beach Club (Nachi Cocom)',
        category: 'Adults Only',
        duration: '5 hrs',
        pricePerPerson: 75,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Capped daily guest count for a tranquil pool, palapa shade, fresh guacamole, and sparkling beach.'
      }
    ]
  },
  'grand-cayman': {
    id: 'grand-cayman',
    name: 'Grand Cayman',
    subtitle: 'George Town',
    dockType: 'Tender',
    tip: 'Grand Cayman is a tender port — small shuttle boats ferry guests ashore in ~10 minutes. Allow extra time when booking independent tours.',
    activities: [
      {
        id: 'gcm-stingray',
        title: 'Stingray City Sandbar Boat & Snorkel',
        category: 'Thrill & Adventure',
        duration: '3.5 hrs',
        pricePerPerson: 85,
        priceTier: '$$',
        ages: '4+',
        highlight: true,
        description: 'Stand waist-deep in glassy turquoise water in the middle of the sea surrounded by friendly southern stingrays.'
      },
      {
        id: 'gcm-sevenmile',
        title: 'Seven Mile Beach Day Pass',
        category: 'Beach & Water',
        duration: '3–4 hrs',
        pricePerPerson: 45,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'World-famous powder-white shoreline with calm turquoise waves just 10 minutes from the tender pier.'
      },
      {
        id: 'gcm-turtle',
        title: 'Cayman Turtle Centre & Lagoon Swim',
        category: 'Family & Kids',
        duration: '3 hrs',
        pricePerPerson: 72,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Learn about sea turtle conservation, view hatchlings, and snorkel in the saltwater turtle lagoon.'
      },
      {
        id: 'gcm-submarine',
        title: 'Atlantis Deep Reef Submarine Ride',
        category: 'Culture & Tours',
        duration: '1.5 hrs',
        pricePerPerson: 129,
        priceTier: '$$$',
        ages: '4+',
        highlight: false,
        description: 'Descend 100 ft in a real air-conditioned submarine to view dramatic coral walls and sunken shipwrecks.'
      },
      {
        id: 'gcm-rumcake',
        title: 'Rum Cake Bakery & Coastal Drive',
        category: 'Food & Drink',
        duration: '2 hrs',
        pricePerPerson: 35,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Quick tasty loop picking up famous Tortuga rum cakes and stopping at Hell’s eerie limestone formations.'
      }
    ]
  },
  'falmouth': {
    id: 'falmouth',
    name: 'Falmouth, Jamaica',
    subtitle: 'Historic Georgian Port',
    dockType: 'Docked',
    tip: 'Falmouth’s gated port courtyard is charming and easy to browse, while top waterfall adventures are about 45–60 minutes away.',
    activities: [
      {
        id: 'jam-dunns',
        title: 'Dunn’s River Falls Climb & Beach',
        category: 'Thrill & Adventure',
        duration: '5 hrs',
        pricePerPerson: 98,
        priceTier: '$$',
        ages: '8+',
        highlight: true,
        description: 'Chain-link hands with guides to climb cool, terraced limestone waterfalls flowing straight into the sea.'
      },
      {
        id: 'jam-rafting',
        title: 'Martha Brae Bamboo River Rafting',
        category: 'Culture & Tours',
        duration: '3.5 hrs',
        pricePerPerson: 85,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Peaceful drift down an emerald jungle river aboard a handcrafted 30-foot bamboo raft steered by a local captain.'
      },
      {
        id: 'jam-jerk',
        title: 'Authentic Jerk Chicken & Culinary Tasting',
        category: 'Food & Drink',
        duration: '3 hrs',
        pricePerPerson: 75,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Savor smoky pimento-wood jerk, festival bread, and Blue Mountain coffee with Jamaican chefs.'
      },
      {
        id: 'jam-beach',
        title: 'Red Stripe / Burwood Beach Escape',
        category: 'Beach & Water',
        duration: '4 hrs',
        pricePerPerson: 65,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Laid-back sandy beach close to Falmouth with turquoise swells and poolside loungers.'
      },
      {
        id: 'jam-ship',
        title: 'Quiet Ship Spa & Brunch Day',
        category: 'Adults Only',
        duration: '3 hrs',
        pricePerPerson: 50,
        priceTier: '$',
        ages: '18+',
        highlight: false,
        description: 'Enjoy Palo Brunch or a discounted port-day massage while decks are extra serene.'
      }
    ]
  },
  'dawes-glacier': {
    id: 'dawes-glacier',
    name: 'Dawes Glacier & Endicott Arm',
    subtitle: 'Scenic Fjord Cruising · Alaska',
    dockType: 'Scenic',
    tip: 'Dress in warm windproof layers + gloves! Bring binoculars and claim a forward/aft railing spot early as the ship rotates slowly 360°.',
    activities: [
      {
        id: 'ak-dg-deck',
        title: 'Glacier Deck Party & Warm Hot Chocolate Bar',
        category: 'Disney Magic',
        duration: '2.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Hot cocoa, wool blankets, and characters bundled in cozy Alaskan parkas while listening for glacier calving thunder.'
      },
      {
        id: 'ak-dg-catamaran',
        title: 'Endicott Arm Glacier Explorer Small Boat',
        category: 'Thrill & Adventure',
        duration: '3.5 hrs',
        pricePerPerson: 245,
        priceTier: '$$$',
        ages: '6+',
        highlight: true,
        description: 'Transfer mid-fjord directly from the cruise ship to a high-speed catamaran that gets much closer to the electric-blue ice face and harbor seals.'
      },
      {
        id: 'ak-dg-wildlife',
        title: 'Naturalist Talk & Whale/Seal Spotting',
        category: 'Culture & Tours',
        duration: '1.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Listen to live onboard commentary about fjord geology, waterfalls, mountain goats, and eagles.'
      },
      {
        id: 'ak-dg-spa',
        title: 'Heated Ceramic Loungers Overlooking Icebergs',
        category: 'Adults Only',
        duration: '1.5 hrs',
        pricePerPerson: 40,
        priceTier: '$',
        ages: '18+',
        highlight: false,
        description: 'Warm up inside the spa thermal suite while misty mountains drift silently past the glass.'
      }
    ]
  },
  'skagway': {
    id: 'skagway',
    name: 'Skagway, Alaska',
    subtitle: 'Klondike Gold Rush Town',
    dockType: 'Docked',
    tip: 'Sit on the LEFT side of the White Pass train going up for the most dramatic canyon drop-offs (and switch on the way back down!).',
    activities: [
      {
        id: 'skg-train',
        title: 'White Pass & Yukon Route Scenic Railway',
        category: 'Culture & Tours',
        duration: '3 hrs',
        pricePerPerson: 155,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Vintage narrow-gauge train climbing 2,865 ft past trestle bridges, waterfalls, and rugged Gold Rush peaks.'
      },
      {
        id: 'skg-sleddog',
        title: 'Yukon Suspension Bridge & Sled Dog Camp',
        category: 'Family & Kids',
        duration: '4.5 hrs',
        pricePerPerson: 195,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Meet real Iditarod huskies, cuddle puppies, and cross the scenic gorge bridge (bring passports for Canada!).'
      },
      {
        id: 'skg-town',
        title: 'Historic Broadway Wooden Boardwalk & Doughnuts',
        category: 'Food & Drink',
        duration: '2 hrs',
        pricePerPerson: 20,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Flat easy stroll straight off the pier with historic saloons, Klondike Doughboy fry bread, and NPS ranger tours.'
      },
      {
        id: 'skg-goldpan',
        title: 'Gold Panning at Dredge Camp',
        category: 'Family & Kids',
        duration: '1.5 hrs',
        pricePerPerson: 55,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Guaranteed real gold flakes in your pan — a classic keepsake adventure for kids.'
      }
    ]
  },
  'juneau': {
    id: 'juneau',
    name: 'Juneau, Alaska',
    subtitle: 'Alaska’s Capital City',
    dockType: 'Docked',
    tip: 'Juneau is the #1 port in Alaska for guaranteed humpback whale sightings — pair it with Mendenhall Glacier in the same half-day!',
    activities: [
      {
        id: 'jnu-whale',
        title: 'Humpback Whale Watch & Mendenhall Glacier Combo',
        category: 'Thrill & Adventure',
        duration: '4.5 hrs',
        pricePerPerson: 185,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Spot bubble-net feeding whales in Auke Bay, then stroll the Nugget Falls trail beside Mendenhall Glacier.'
      },
      {
        id: 'jnu-heli',
        title: 'Glacier Helicopter Landing & Dogsledding',
        category: 'Thrill & Adventure',
        duration: '3.5 hrs',
        pricePerPerson: 425,
        priceTier: '$$$',
        ages: '6+',
        highlight: true,
        description: 'Ultimate bucket-list splurge: fly over crevasses and mush a dog team on snow atop a towering icefield.'
      },
      {
        id: 'jnu-tram',
        title: 'Goldbelt Mount Roberts Tramway',
        category: 'Culture & Tours',
        duration: '1.5 hrs',
        pricePerPerson: 55,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Quick cable car right at the pier whisking you 1,800 ft up for rainforest trails and sweeping channel views.'
      },
      {
        id: 'jnu-crab',
        title: 'Tracy’s King Crab Shack Dockside Feast',
        category: 'Food & Drink',
        duration: '1.5 hrs',
        pricePerPerson: 65,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Iconic steaming crab legs, bisque, and mini crab cakes steps from the cruise ship.'
      }
    ]
  },
  'ketchikan': {
    id: 'ketchikan',
    name: 'Ketchikan, Alaska',
    subtitle: 'Salmon Capital of the World',
    dockType: 'Docked',
    tip: 'It rains ~235 days a year here, so pack waterproof jackets — the lush mossy rainforest looks magical in light mist!',
    activities: [
      {
        id: 'ktn-lumberjack',
        title: 'Great Alaskan Lumberjack Show',
        category: 'Family & Kids',
        duration: '1.5 hrs',
        pricePerPerson: 48,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'High-energy axe-throwing, speed climbing, and log-rolling competition in a covered heated arena right off the dock.'
      },
      {
        id: 'ktn-creek',
        title: 'Historic Creek Street Boardwalk & Salmon Ladder',
        category: 'Culture & Tours',
        duration: '2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Colorful stilted shops hovering over rushing water where you can spot leaping salmon and seals in summer.'
      },
      {
        id: 'ktn-floatplane',
        title: 'Misty Fjords National Monument Floatplane',
        category: 'Thrill & Adventure',
        duration: '2.5 hrs',
        pricePerPerson: 310,
        priceTier: '$$$',
        ages: '6+',
        highlight: false,
        description: 'Water takeoff right from the harbor over towering granite cliffs and mirror-still emerald lakes.'
      },
      {
        id: 'ktn-totem',
        title: 'Totem Bight State Historical Park',
        category: 'Culture & Tours',
        duration: '2.5 hrs',
        pricePerPerson: 59,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Scenic rainforest walk exploring restored Tlingit and Haida totem poles and a traditional clan house.'
      }
    ]
  },
  'rome': {
    id: 'rome',
    name: 'Civitavecchia / Rome, Italy',
    subtitle: 'Eternal City Day Excursion',
    dockType: 'Docked',
    tip: 'Rome is ~75–90 minutes from the cruise port. Because of traffic, booking a Disney excursion or a tightly timed private driver protects your all-aboard time.',
    activities: [
      {
        id: 'rom-highlights',
        title: 'Colosseum, Trevi Fountain & Roman Forum Tour',
        category: 'Culture & Tours',
        duration: '9 hrs',
        pricePerPerson: 229,
        priceTier: '$$$',
        ages: '6+',
        highlight: true,
        description: 'Hit Rome’s iconic landmarks with skip-the-line timed entry and guaranteed return to the ship.'
      },
      {
        id: 'rom-vatican',
        title: 'Vatican Museums, Sistine Chapel & St. Peter’s',
        category: 'Culture & Tours',
        duration: '8 hrs',
        pricePerPerson: 245,
        priceTier: '$$$',
        ages: '8+',
        highlight: false,
        description: 'Guided deep dive through Michelangelo’s masterpiece ceiling and vast historic galleries (shoulders/knees covered).'
      },
      {
        id: 'rom-pasta',
        title: 'Countryside Italian Pasta-Making & Vineyard Lunch',
        category: 'Food & Drink',
        duration: '6 hrs',
        pricePerPerson: 165,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Skip big-city rush and roll fresh fettuccine by hand in a scenic Lazio farmhouse.'
      },
      {
        id: 'rom-gelato',
        title: 'Walkable Civitavecchia Seafront & Gelato',
        category: 'Family & Kids',
        duration: '2.5 hrs',
        pricePerPerson: 15,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Relaxed morning exploring the local market and seaside promenade if kids are tired from touring.'
      }
    ]
  },
  'naples': {
    id: 'naples',
    name: 'Naples, Italy',
    subtitle: 'Pompeii, Sorrento & Amalfi Coast',
    dockType: 'Docked',
    tip: 'Pick ONE main region (Pompeii OR Capri OR Amalfi/Sorrento) — trying to squeeze all three in one day leaves no time to breathe.',
    activities: [
      {
        id: 'nap-pompeii',
        title: 'Ancient Ruins of Pompeii & Mount Vesuvius Views',
        category: 'Culture & Tours',
        duration: '4.5 hrs',
        pricePerPerson: 115,
        priceTier: '$$',
        ages: '6+',
        highlight: true,
        description: 'Walk frozen-in-time Roman streets, bakeries, and frescoed villas with an archaeologist guide.'
      },
      {
        id: 'nap-sorrento',
        title: 'Amalfi Coast Drive & Sorrento Lemon Groves',
        category: 'Food & Drink',
        duration: '8 hrs',
        pricePerPerson: 185,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Cliffside ocean views, handmade limoncello, and strolling picturesque Positano or Sorrento lanes.'
      },
      {
        id: 'nap-pizza',
        title: 'Historic Naples Wood-Fired Pizza Tasting',
        category: 'Food & Drink',
        duration: '2.5 hrs',
        pricePerPerson: 55,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Walkable from the pier into the birthplace of Margherita pizza for blistered, molten perfection.'
      },
      {
        id: 'nap-capri',
        title: 'High-Speed Hydrofoil to Island of Capri',
        category: 'Beach & Water',
        duration: '7 hrs',
        pricePerPerson: 165,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: false,
        description: 'Ride across the Bay of Naples to pastel cliffside cafes, chairlift views, and crystalline coves.'
      }
    ]
  },
  'florence': {
    id: 'florence',
    name: 'Livorno / Florence & Pisa',
    subtitle: 'Tuscany Port Day',
    dockType: 'Docked',
    tip: 'Pisa is only 30 min away; Florence is ~90 min. Many families choose "Pisa + Tuscan lunch" for a relaxed pace with kids.',
    activities: [
      {
        id: 'flr-city',
        title: 'Florence Duomo, Ponte Vecchio & Gelato Walk',
        category: 'Culture & Tours',
        duration: '9 hrs',
        pricePerPerson: 189,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Renaissance squares, goldsmith bridge views, leather markets, and quick photo stop at Pisa on return.'
      },
      {
        id: 'flr-pisa',
        title: 'Leaning Tower of Pisa & Tuscan Farmhouse',
        category: 'Family & Kids',
        duration: '5 hrs',
        pricePerPerson: 115,
        priceTier: '$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Classic silly holding-up-the-tower photos paired with relaxed olive oil and focaccia tasting.'
      },
      {
        id: 'flr-chianti',
        title: 'Chianti Rolling Hills Wine Tasting',
        category: 'Adults Only',
        duration: '6 hrs',
        pricePerPerson: 165,
        priceTier: '$$$',
        ages: '18+',
        highlight: false,
        description: 'Cypress-lined roads, medieval hill towns, and local Sangiovese tastings.'
      },
      {
        id: 'flr-ship',
        title: 'Quiet Mediterranean Pool & Afternoon Movie',
        category: 'Ship Activities',
        duration: '3 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Recharge mid-week with virtually empty pools and freshly baked deck pizza.'
      }
    ]
  },
  'villefranche': {
    id: 'villefranche',
    name: 'Villefranche-sur-Mer, France',
    subtitle: 'French Riviera · Nice & Monaco',
    dockType: 'Tender',
    tip: 'Villefranche itself is one of the prettiest pastel villages on the Riviera — zero stress if you just stroll and swim off the tender dock!',
    activities: [
      {
        id: 'vil-eze',
        title: 'Medieval Village of Èze & Monaco Grand Prix Route',
        category: 'Culture & Tours',
        duration: '5 hrs',
        pricePerPerson: 135,
        priceTier: '$$$',
        ages: 'All Ages',
        highlight: true,
        description: 'Cliff-hugging stone village perfumery, cactus gardens, and glamorous harbor views of Monte Carlo.'
      },
      {
        id: 'vil-nice',
        title: 'Nice Flower Market & Promenade des Anglais',
        category: 'Food & Drink',
        duration: '4 hrs',
        pricePerPerson: 65,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'Easy 10-minute train ride to browse lavender stalls, warm socca flatbread, and bright turquoise coast.'
      },
      {
        id: 'vil-beach',
        title: 'Plage des Marinières Cove Swim & Croissants',
        category: 'Beach & Water',
        duration: '3 hrs',
        pricePerPerson: 15,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Walk 5 minutes from the tender pier to a picturesque crescent beach right beneath pastel houses.'
      },
      {
        id: 'vil-rothschild',
        title: 'Villa Ephrussi de Rothschild Gardens',
        category: 'Culture & Tours',
        duration: '2.5 hrs',
        pricePerPerson: 45,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Blush-pink Belle Époque palace surrounded by musical fountains overlooking two Mediterranean bays.'
      }
    ]
  },
  'embark-sin': {
    id: 'embark-sin',
    name: 'Singapore (Marina Bay)',
    subtitle: 'Marina Bay Cruise Centre · Embarkation',
    dockType: 'Homeport',
    tip: 'Fly in at least 2 days early to beat jet lag and explore Jewel Changi Airport’s indoor waterfall right inside the terminal.',
    activities: [
      {
        id: 'sin-jewel',
        title: 'Jewel Changi Rain Vortex & Canopy Park (Pre-Cruise)',
        category: 'Family & Kids',
        duration: '2–3 hrs',
        pricePerPerson: 22,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'World’s tallest indoor waterfall wrapped in a terraced rainforest right inside Changi Airport.'
      },
      {
        id: 'sin-gardens',
        title: 'Gardens by the Bay & Cloud Forest',
        category: 'Culture & Tours',
        duration: '3 hrs',
        pricePerPerson: 42,
        priceTier: '$',
        ages: 'All Ages',
        highlight: true,
        description: 'Futuristic Supertree Grove light show and mist-cooled glass domes just minutes from the cruise pier.'
      },
      {
        id: 'sin-hawker',
        title: 'Lau Pa Sat Hawker Centre Night Food Crawl',
        category: 'Food & Drink',
        duration: '2 hrs',
        pricePerPerson: 28,
        priceTier: '$',
        ages: 'All Ages',
        highlight: false,
        description: 'Legendary open-air street food market featuring satay skewers, chicken rice, laksa, and fresh mango desserts.'
      },
      {
        id: 'sin-boarding',
        title: 'Board Disney Adventure & Imagination Garden Welcome',
        category: 'Disney Magic',
        duration: '1.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Step into the centerpiece open-air courtyard castle theater anchoring Disney’s largest-ever cruise ship.'
      }
    ]
  },
  'singapore-sea': {
    id: 'singapore-sea',
    name: 'Magic at Sea (Disney Adventure)',
    subtitle: '7 Immersive Onboard Worlds',
    dockType: 'At Sea',
    tip: 'Disney Adventure sails destination-free "Magic at Sea" voyages — treat each themed zone onboard like its own theme-park land!',
    activities: [
      {
        id: 'adv-marvel',
        title: 'Marvel Landing: Ironcycle Test Run Coaster',
        category: 'Thrill & Adventure',
        duration: '1 hr',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '48"+',
        highlight: true,
        description: 'The first-ever rollercoaster at sea suspended high above the upper decks alongside Groot Galaxy Spin.'
      },
      {
        id: 'adv-garden',
        title: 'Disney Imagination Garden Live Stage Shows',
        category: 'Disney Magic',
        duration: '1 hr',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Open-air valley amphitheater hosting high-energy daytime and evening theatrical productions.'
      },
      {
        id: 'adv-sanfran',
        title: 'San Fransokyo Street & Big Hero Arcade',
        category: 'Family & Kids',
        duration: '2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Vibrant East-meets-West alley with gaming lounges, Baymax sightings, and themed snacks.'
      },
      {
        id: 'adv-toystory',
        title: 'Toy Story Place Water Play & Slides',
        category: 'Beach & Water',
        duration: '2 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Family pool deck, splash pads, and oversized slides framed by Sunnyside-style decor.'
      },
      {
        id: 'adv-dining',
        title: 'Palo Trattoria & Mike & Sulley’s Flavors of Asia',
        category: 'Adults Only',
        duration: '2 hrs',
        pricePerPerson: 60,
        priceTier: '$$',
        ages: '18+',
        highlight: false,
        description: 'Specialty steakhouse, omakase, and elevated Italian dinners perfect for a parents’ evening out.'
      },
      {
        id: 'adv-reef',
        title: 'Disney Discovery Reef & Town Square Stroll',
        category: 'Ship Activities',
        duration: '1.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Browse coastal-themed shops, cafés, and glowing bioluminescent evening lighting across the ship.'
      }
    ]
  },
  'at-sea': {
    id: 'at-sea',
    name: 'Day at Sea',
    subtitle: 'Full Day of Onboard Magic',
    dockType: 'At Sea',
    tip: 'Check the Disney Cruise Line Navigator app the night before and heart your favorite trivia, craft classes, and character meets so you get 15-min reminders!',
    activities: [
      {
        id: 'sea-broadway',
        title: 'Broadway-Style Evening Stage Spectacular',
        category: 'Disney Magic',
        duration: '1 hr',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: true,
        description: 'Arrive 20 minutes early at the Walt Disney Theatre for dazzling live theatrical productions.'
      },
      {
        id: 'sea-aquamouse',
        title: 'AquaMouse / AquaDuck Water Coaster',
        category: 'Ship Activities',
        duration: '1 hr',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '42"+',
        highlight: true,
        description: 'Ride right as early dinner starts or during port morning for the shortest queue!'
      },
      {
        id: 'sea-palo',
        title: 'Palo Brunch (Adults-Only Signature Dining)',
        category: 'Adults Only',
        duration: '2 hrs',
        pricePerPerson: 50,
        priceTier: '$$',
        ages: '18+',
        highlight: true,
        description: 'Ocean-view champagne brunch featuring chicken parm, flatbreads, and decadent desserts — book right when your window opens.'
      },
      {
        id: 'sea-dining',
        title: 'Rotational Immersive Dinner Experience',
        category: 'Food & Drink',
        duration: '1.75 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Themed dining rooms with interactive shows (Arendelle, Worlds of Marvel, Animator’s Palate, and more) with servers who rotate with you.'
      },
      {
        id: 'sea-kids',
        title: 'Oceaneer Club & Edge / Vibe Hangouts',
        category: 'Family & Kids',
        duration: '2–3 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: '3–17',
        highlight: false,
        description: 'Slide into Star Wars, Marvel, or Fairy Tale themed kids’ worlds while parents grab a quiet coffee.'
      },
      {
        id: 'sea-tasting',
        title: 'Beverage Tasting Seminar (Chocolate, Mixology, or Wine)',
        category: 'Adults Only',
        duration: '1 hr',
        pricePerPerson: 45,
        priceTier: '$$',
        ages: '21+',
        highlight: false,
        description: 'Fun, generous guided pairing session hosted in one of the ship’s sleek themed lounges.'
      },
      {
        id: 'sea-pirate',
        title: 'Pirate Night Deck Party & Fireworks at Sea',
        category: 'Disney Magic',
        duration: '1.5 hrs',
        pricePerPerson: 0,
        priceTier: 'Included',
        ages: 'All Ages',
        highlight: false,
        description: 'Select Bahamian & Caribbean sailings only: dress up in bandanas and watch fireworks sparkle over the open ocean.'
      }
    ]
  }
};

const CRUISES = [
  {
    id: 'wish-4n-bahamas',
    shipSlug: 'wish',
    title: '4-Night Bahamian Cruise',
    ship: 'Disney Wish',
    shipClass: 'Wish Class',
    region: 'Bahamas',
    nights: 4,
    sailDate: '2027-02-15',
    returnDate: '2027-02-19',
    dateLabel: 'Feb 15 – 19, 2027',
    homeport: 'Port Canaveral, FL',
    airportCode: 'MCO',
    allAboardTime: '15:45',
    debarkStartTime: '07:30',
    pricePerPerson: 1180,
    image: 'assets/bahamas-hero.jpg',
    badge: 'Most Popular First Cruise',
    passportNote: 'Closed-loop U.S. sailing: passport recommended (required if flying home mid-trip in an emergency), though original birth certificate + gov ID works for U.S. citizens.',
    bookingWindowTip: 'First-time guests (New): 75 days prior · Silver: 90 days · Gold: 105 days · Platinum: 120 days · Pearl: 123 days.',
    highlights: ['Worlds of Marvel & Arendelle dining', 'AquaMouse attraction at sea', 'Pirate Night fireworks'],
    itinerary: [
      { day: 1, date: 'Feb 15', portId: 'embark-mco', ashore: 'Board 11:00–3:30 PM', allAboard: '3:45 PM', sailAway: '4:45 PM' },
      { day: 2, date: 'Feb 16', portId: 'nassau', ashore: '9:30 AM', allAboard: '5:15 PM' },
      { day: 3, date: 'Feb 17', portId: 'castaway-cay', ashore: '8:30 AM', allAboard: '4:45 PM' },
      { day: 4, date: 'Feb 18', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 5, date: 'Feb 19', portId: 'embark-mco', labelOverride: 'Debarkation · Port Canaveral', ashore: 'Debark 7:30–9:00 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  },
  {
    id: 'destiny-5n-doubledip',
    shipSlug: 'destiny',
    title: '5-Night Bahamian Double-Island',
    ship: 'Disney Destiny',
    shipClass: 'Wish Class (Heroes & Villains)',
    region: 'Bahamas',
    nights: 5,
    sailDate: '2027-03-20',
    returnDate: '2027-03-25',
    dateLabel: 'Mar 20 – 25, 2027',
    homeport: 'Fort Lauderdale, FL',
    airportCode: 'FLL',
    allAboardTime: '15:45',
    debarkStartTime: '07:15',
    pricePerPerson: 1520,
    image: 'assets/bahamas-hero.jpg',
    badge: 'Both Private Islands!',
    passportNote: 'Closed-loop from Fort Lauderdale: valid passport strongly recommended, especially for easy emergency travel.',
    bookingWindowTip: 'Book Lookout Cay cabanas and Palo Brunch at midnight ET when your Castaway Club window opens.',
    highlights: ['Both Castaway Cay & Lookout Cay', '15-min airport-to-port transfer', 'Heroes & Villains themed ship'],
    itinerary: [
      { day: 1, date: 'Mar 20', portId: 'embark-fll', ashore: 'Board 11:00–3:30 PM', allAboard: '3:45 PM', sailAway: '4:30 PM' },
      { day: 2, date: 'Mar 21', portId: 'lookout-cay', ashore: '8:30 AM', allAboard: '4:45 PM' },
      { day: 3, date: 'Mar 22', portId: 'nassau', ashore: '9:30 AM', allAboard: '5:00 PM' },
      { day: 4, date: 'Mar 23', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 5, date: 'Mar 24', portId: 'castaway-cay', ashore: '8:30 AM', allAboard: '4:45 PM' },
      { day: 6, date: 'Mar 25', portId: 'embark-fll', labelOverride: 'Debarkation · Fort Lauderdale', ashore: 'Debark 7:15–9:00 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  },
  {
    id: 'dream-4n-bahamas',
    shipSlug: 'dream',
    title: '4-Night Bahamian & Lookout Cay',
    ship: 'Disney Dream',
    shipClass: 'Dream Class',
    region: 'Bahamas',
    nights: 4,
    sailDate: '2027-03-04',
    returnDate: '2027-03-08',
    dateLabel: 'Mar 4 – 8, 2027',
    homeport: 'Fort Lauderdale, FL',
    airportCode: 'FLL',
    allAboardTime: '15:45',
    debarkStartTime: '07:15',
    pricePerPerson: 1080,
    image: 'assets/bahamas-hero.jpg',
    badge: 'Great Value Getaway',
    passportNote: 'Closed-loop from Fort Lauderdale: valid passport recommended for peace of mind in case of emergency air travel.',
    bookingWindowTip: 'Dream Class ships have AquaDuck, Remy & Palo, plus an expansive adult-only District nightlife area.',
    highlights: ['Easy 15-min FLL airport hop', 'Disney Lookout Cay pink-sand beach', 'AquaDuck & Beauty and the Beast show'],
    itinerary: [
      { day: 1, date: 'Mar 4', portId: 'embark-fll', ashore: 'Board 11:00–3:30 PM', allAboard: '3:45 PM', sailAway: '4:30 PM' },
      { day: 2, date: 'Mar 5', portId: 'lookout-cay', ashore: '8:30 AM', allAboard: '4:45 PM' },
      { day: 3, date: 'Mar 6', portId: 'nassau', ashore: '9:30 AM', allAboard: '5:00 PM' },
      { day: 4, date: 'Mar 7', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 5, date: 'Mar 8', portId: 'embark-fll', labelOverride: 'Debarkation · Fort Lauderdale', ashore: 'Debark 7:15–9:00 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  },
  {
    id: 'treasure-7n-eastern',
    shipSlug: 'treasure',
    title: '7-Night Eastern Caribbean',
    ship: 'Disney Treasure',
    shipClass: 'Wish Class (Adventure)',
    region: 'Caribbean',
    nights: 7,
    sailDate: '2027-04-10',
    returnDate: '2027-04-17',
    dateLabel: 'Apr 10 – 17, 2027',
    homeport: 'Port Canaveral, FL',
    airportCode: 'MCO',
    allAboardTime: '15:45',
    debarkStartTime: '07:30',
    pricePerPerson: 2390,
    image: 'assets/caribbean.jpg',
    badge: 'Flagship 7-Night',
    passportNote: 'Visits British Virgin Islands (Tortola) & U.S. Virgin Islands (St. Thomas): passport strongly recommended for every traveler.',
    bookingWindowTip: 'The Baths at Virgin Gorda and St. John Trunk Bay sell out first — reserve as soon as booking opens.',
    highlights: ['3 full relaxing sea days', 'Plaza de Coco themed dining', 'Tortola, St. Thomas & Castaway Cay'],
    itinerary: [
      { day: 1, date: 'Apr 10', portId: 'embark-mco', ashore: 'Board 11:00–3:30 PM', allAboard: '3:45 PM', sailAway: '4:45 PM' },
      { day: 2, date: 'Apr 11', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 3, date: 'Apr 12', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 4, date: 'Apr 13', portId: 'tortola', ashore: '7:45 AM', allAboard: '5:30 PM' },
      { day: 5, date: 'Apr 14', portId: 'st-thomas', ashore: '7:30 AM', allAboard: '4:00 PM' },
      { day: 6, date: 'Apr 15', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 7, date: 'Apr 16', portId: 'castaway-cay', ashore: '9:15 AM', allAboard: '4:45 PM' },
      { day: 8, date: 'Apr 17', portId: 'embark-mco', labelOverride: 'Debarkation · Port Canaveral', ashore: 'Debark 7:30–9:00 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  },
  {
    id: 'fantasy-7n-western',
    shipSlug: 'fantasy',
    title: '7-Night Western Caribbean',
    ship: 'Disney Fantasy',
    shipClass: 'Dream Class',
    region: 'Caribbean',
    nights: 7,
    sailDate: '2027-05-08',
    returnDate: '2027-05-15',
    dateLabel: 'May 8 – 15, 2027',
    homeport: 'Port Canaveral, FL',
    airportCode: 'MCO',
    allAboardTime: '15:45',
    debarkStartTime: '07:30',
    pricePerPerson: 2180,
    image: 'assets/caribbean.jpg',
    badge: 'Best Value 7-Night',
    passportNote: 'Visits Mexico, Cayman Islands & Jamaica: valid passports strongly recommended for all travelers.',
    bookingWindowTip: 'Note Grand Cayman is a tender port — avoid scheduling independent morning tours within 30 min of arrival.',
    highlights: ['AquaDuck water coaster', 'Stingrays, reefs & waterfalls', 'Classic grand ocean-liner feel'],
    itinerary: [
      { day: 1, date: 'May 8', portId: 'embark-mco', ashore: 'Board 11:00–3:30 PM', allAboard: '3:45 PM', sailAway: '4:45 PM' },
      { day: 2, date: 'May 9', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 3, date: 'May 10', portId: 'cozumel', ashore: '8:15 AM', allAboard: '4:45 PM' },
      { day: 4, date: 'May 11', portId: 'grand-cayman', ashore: '10:30 AM (Tender)', allAboard: '5:30 PM' },
      { day: 5, date: 'May 12', portId: 'falmouth', ashore: '7:45 AM', allAboard: '4:30 PM' },
      { day: 6, date: 'May 13', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 7, date: 'May 14', portId: 'castaway-cay', ashore: '9:30 AM', allAboard: '4:45 PM' },
      { day: 8, date: 'May 15', portId: 'embark-mco', labelOverride: 'Debarkation · Port Canaveral', ashore: 'Debark 7:30–9:00 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  },
  {
    id: 'wonder-7n-alaska',
    shipSlug: 'wonder',
    title: '7-Night Alaskan Glacier Cruise',
    ship: 'Disney Wonder',
    shipClass: 'Classic Class',
    region: 'Alaska',
    nights: 7,
    sailDate: '2027-06-21',
    returnDate: '2027-06-28',
    dateLabel: 'Jun 21 – 28, 2027',
    homeport: 'Vancouver, BC',
    airportCode: 'YVR',
    allAboardTime: '16:00',
    debarkStartTime: '07:45',
    pricePerPerson: 2640,
    image: 'assets/alaska.jpg',
    badge: 'Bucket-List Favorite',
    passportNote: 'Valid passport REQUIRED for air travel into Vancouver, Canada and border-crossing excursions like the Yukon.',
    bookingWindowTip: 'Book White Pass train and Glacier Explorer catamaran as early as possible — small-boat capacity is limited.',
    highlights: ['Dawes Glacier scenic cruising', 'Whale watching & historic towns', 'Frozen live stage spectacular'],
    itinerary: [
      { day: 1, date: 'Jun 21', portId: 'embark-yvr', ashore: 'Board 11:30–3:45 PM', allAboard: '4:00 PM', sailAway: '5:00 PM' },
      { day: 2, date: 'Jun 22', portId: 'at-sea', ashore: 'Inside Passage Cruising', allAboard: 'Onboard' },
      { day: 3, date: 'Jun 23', portId: 'dawes-glacier', ashore: 'Scenic All Morning', allAboard: 'Onboard' },
      { day: 4, date: 'Jun 24', portId: 'skagway', ashore: '7:15 AM', allAboard: '7:30 PM' },
      { day: 5, date: 'Jun 25', portId: 'juneau', ashore: '7:45 AM', allAboard: '4:45 PM' },
      { day: 6, date: 'Jun 26', portId: 'ketchikan', ashore: '11:15 AM', allAboard: '7:15 PM' },
      { day: 7, date: 'Jun 27', portId: 'at-sea', ashore: 'Scenic At Sea', allAboard: 'Onboard' },
      { day: 8, date: 'Jun 28', portId: 'embark-yvr', labelOverride: 'Debarkation · Vancouver', ashore: 'Debark 7:45–9:15 AM', allAboard: 'SkyTrain / Transfer', isDebark: true }
    ]
  },
  {
    id: 'magic-7n-med',
    shipSlug: 'magic',
    title: '7-Night Western Mediterranean',
    ship: 'Disney Magic',
    shipClass: 'Classic Class',
    region: 'Europe',
    nights: 7,
    sailDate: '2027-07-17',
    returnDate: '2027-07-24',
    dateLabel: 'Jul 17 – 24, 2027',
    homeport: 'Barcelona, Spain',
    airportCode: 'BCN',
    allAboardTime: '17:00',
    debarkStartTime: '07:30',
    pricePerPerson: 2980,
    image: 'assets/mediterranean.jpg',
    badge: 'European Summer',
    passportNote: 'Valid passport REQUIRED with at least 6 months validity beyond return date. Check EU ETIAS travel authorization requirements before flying.',
    bookingWindowTip: 'Fly into Barcelona at least 2 days early — overnight transatlantic delays are common and jet lag hits kids hard on Day 1.',
    highlights: ['Rome, Pompeii, Florence & Riviera', 'Long port days for deep exploring', 'Tangled live stage show'],
    itinerary: [
      { day: 1, date: 'Jul 17', portId: 'embark-bcn', ashore: 'Board 11:30–4:30 PM', allAboard: '5:00 PM', sailAway: '6:00 PM' },
      { day: 2, date: 'Jul 18', portId: 'at-sea', ashore: 'Mediterranean Sea Day', allAboard: 'Onboard' },
      { day: 3, date: 'Jul 19', portId: 'naples', ashore: '7:45 AM', allAboard: '6:30 PM' },
      { day: 4, date: 'Jul 20', portId: 'rome', ashore: '7:15 AM', allAboard: '6:45 PM' },
      { day: 5, date: 'Jul 21', portId: 'florence', ashore: '7:30 AM', allAboard: '7:00 PM' },
      { day: 6, date: 'Jul 22', portId: 'villefranche', ashore: '8:15 AM (Tender)', allAboard: '5:45 PM' },
      { day: 7, date: 'Jul 23', portId: 'at-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 8, date: 'Jul 24', portId: 'embark-bcn', labelOverride: 'Debarkation · Barcelona', ashore: 'Debark 7:30–9:30 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  },
  {
    id: 'adventure-4n-singapore',
    shipSlug: 'adventure',
    title: '4-Night Singapore Magic at Sea',
    ship: 'Disney Adventure',
    shipClass: 'Global Class (208,000 GT)',
    region: 'Asia',
    nights: 4,
    sailDate: '2027-08-12',
    returnDate: '2027-08-16',
    dateLabel: 'Aug 12 – 16, 2027',
    homeport: 'Marina Bay, Singapore',
    airportCode: 'SIN',
    allAboardTime: '16:30',
    debarkStartTime: '07:30',
    pricePerPerson: 950,
    image: 'assets/singapore.jpg',
    badge: 'Largest Ship · Asia',
    passportNote: 'Valid passport REQUIRED with 6+ months validity + submit the free SG Arrival Card within 3 days before arriving in Singapore.',
    bookingWindowTip: 'Book Ironcycle Test Run times and Palo Trattoria early — Asia voyages sail with no port stops, so onboard demand is high.',
    highlights: ['Ironcycle Test Run coaster at sea', '7 immersive themed zones', 'No port rush — pure resort ship'],
    itinerary: [
      { day: 1, date: 'Aug 12', portId: 'embark-sin', ashore: 'Board 12:00–4:00 PM', allAboard: '4:30 PM', sailAway: '5:30 PM' },
      { day: 2, date: 'Aug 13', portId: 'singapore-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 3, date: 'Aug 14', portId: 'singapore-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 4, date: 'Aug 15', portId: 'singapore-sea', ashore: 'Full Day At Sea', allAboard: 'Onboard' },
      { day: 5, date: 'Aug 16', portId: 'embark-sin', labelOverride: 'Debarkation · Marina Bay', ashore: 'Debark 7:30–9:30 AM', allAboard: 'Airport Transfer', isDebark: true }
    ]
  }
];

// Complete 8-Ship Disney Cruise Line Fleet Directory
const FLEET_DIRECTORY = [
  { slug: 'magic', name: 'Disney Magic', shipClass: 'Magic Class', launched: 1998, tonnage: '83,969 GT', guests: '2,713', signature: 'Tangled show & Rapunzel’s Royal Table', homeport: 'Barcelona / Seasonal U.S.', cruiseId: 'magic-7n-med', image: 'assets/mediterranean.jpg' },
  { slug: 'wonder', name: 'Disney Wonder', shipClass: 'Magic Class', launched: 1999, tonnage: '83,969 GT', guests: '2,713', signature: 'Frozen show & Tiana’s Place', homeport: 'Vancouver / San Diego', cruiseId: 'wonder-7n-alaska', image: 'assets/alaska.jpg' },
  { slug: 'dream', name: 'Disney Dream', shipClass: 'Dream Class', launched: 2011, tonnage: '129,690 GT', guests: '4,000', signature: 'AquaDuck & Beauty and the Beast', homeport: 'Fort Lauderdale, FL', cruiseId: 'dream-4n-bahamas', image: 'assets/bahamas-hero.jpg' },
  { slug: 'fantasy', name: 'Disney Fantasy', shipClass: 'Dream Class', launched: 2012, tonnage: '129,750 GT', guests: '4,000', signature: 'AquaDuck & grand classic atrium', homeport: 'Port Canaveral, FL', cruiseId: 'fantasy-7n-western', image: 'assets/caribbean.jpg' },
  { slug: 'wish', name: 'Disney Wish', shipClass: 'Wish Class', launched: 2022, tonnage: '144,000 GT', guests: '4,000', signature: 'AquaMouse & Worlds of Marvel', homeport: 'Port Canaveral, FL', cruiseId: 'wish-4n-bahamas', image: 'assets/bahamas-hero.jpg' },
  { slug: 'treasure', name: 'Disney Treasure', shipClass: 'Wish Class', launched: 2024, tonnage: '144,000 GT', guests: '4,000', signature: 'Plaza de Coco & Moana show', homeport: 'Port Canaveral, FL', cruiseId: 'treasure-7n-eastern', image: 'assets/caribbean.jpg' },
  { slug: 'destiny', name: 'Disney Destiny', shipClass: 'Wish Class', launched: 2025, tonnage: '144,000 GT', guests: '4,000', signature: 'Heroes & Villains theming', homeport: 'Fort Lauderdale, FL', cruiseId: 'destiny-5n-doubledip', image: 'assets/bahamas-hero.jpg' },
  { slug: 'adventure', name: 'Disney Adventure', shipClass: 'Global Class', launched: 2026, tonnage: '208,000 GT', guests: '6,700', signature: 'Ironcycle Test Run & 7 themed lands', homeport: 'Marina Bay, Singapore', cruiseId: 'adventure-4n-singapore', image: 'assets/singapore.jpg' }
];

// Embedded fallback copy of data/daily-feed.json (used when opened offline via file://)
const FALLBACK_DAILY_FEED = {
  schemaVersion: 1,
  lastUpdated: '2026-12-30T06:00:00Z',
  nextScheduledUpdate: '2026-12-31T06:00:00Z',
  sourceMode: 'sample-snapshot',
  sourceNote: 'Illustrative daily snapshot ready for automated API updates via .github/workflows/daily-update.yml',
  ships: {
    magic: { currentStatus: 'In Port', currentLocation: 'Naples, Italy', nextPort: 'Civitavecchia / Rome', lat: 40.84, lng: 14.26, nextLat: 42.09, nextLng: 11.79, pastStops: [{ name: 'Barcelona, Spain', lat: 41.35, lng: 2.17 }], pastRoute: [[41.35, 2.17], [40.85, 4.20], [40.40, 7.30], [39.95, 10.60], [40.30, 12.80], [40.84, 14.26]], nextRoute: [[40.84, 14.26], [40.95, 13.40], [41.45, 12.35], [42.09, 11.79]], speedKnots: 0.0, heading: 'Moored' },
    wonder: { currentStatus: 'At Sea', currentLocation: 'Inside Passage, British Columbia', nextPort: 'Juneau, Alaska', lat: 54.82, lng: -131.05, nextLat: 58.30, nextLng: -134.42, pastStops: [{ name: 'Vancouver, BC', lat: 49.29, lng: -123.11 }], pastRoute: [[49.29, -123.11], [49.45, -123.95], [50.10, -125.15], [50.70, -127.00], [51.90, -128.60], [53.40, -129.90], [54.82, -131.05]], nextRoute: [[54.82, -131.05], [55.55, -131.90], [56.35, -132.90], [57.25, -133.75], [57.95, -134.10], [58.30, -134.42]], speedKnots: 18.4, heading: 'NNW' },
    dream: { currentStatus: 'In Port', currentLocation: 'Disney Lookout Cay, Eleuthera', nextPort: 'Fort Lauderdale, FL', lat: 24.63, lng: -76.16, nextLat: 26.09, nextLng: -80.12, pastStops: [{ name: 'Fort Lauderdale, FL', lat: 26.09, lng: -80.12 }, { name: 'Nassau, Bahamas', lat: 25.08, lng: -77.35 }], pastRoute: [[26.09, -80.12], [25.88, -79.45], [25.60, -78.60], [25.08, -77.35], [24.82, -76.75], [24.63, -76.16]], nextRoute: [[24.63, -76.16], [24.42, -76.45], [24.75, -77.20], [25.45, -78.15], [25.95, -79.25], [26.09, -80.12]], speedKnots: 0.0, heading: 'Docked' },
    fantasy: { currentStatus: 'At Sea', currentLocation: 'Western Caribbean', nextPort: 'Cozumel, Mexico', lat: 19.75, lng: -83.12, nextLat: 20.51, nextLng: -86.95, pastStops: [{ name: 'Port Canaveral, FL', lat: 28.41, lng: -80.60 }, { name: 'Grand Cayman', lat: 19.30, lng: -81.38 }], pastRoute: [[28.41, -80.60], [27.40, -79.80], [25.80, -79.55], [24.30, -80.35], [23.85, -82.40], [22.10, -84.95], [20.45, -84.10], [19.30, -81.38], [19.75, -83.12]], nextRoute: [[19.75, -83.12], [20.05, -84.60], [20.28, -85.90], [20.51, -86.95]], speedKnots: 19.2, heading: 'WNW' },
    wish: { currentStatus: 'In Port', currentLocation: 'Disney Castaway Cay, Bahamas', nextPort: 'Port Canaveral, FL', lat: 26.08, lng: -77.54, nextLat: 28.41, nextLng: -80.60, pastStops: [{ name: 'Port Canaveral, FL', lat: 28.41, lng: -80.60 }, { name: 'Nassau, Bahamas', lat: 25.08, lng: -77.35 }], pastRoute: [[28.41, -80.60], [27.80, -79.70], [26.75, -79.10], [25.95, -78.15], [25.08, -77.35], [25.60, -77.15], [26.08, -77.54]], nextRoute: [[26.08, -77.54], [26.40, -77.95], [27.15, -78.80], [27.90, -79.75], [28.41, -80.60]], speedKnots: 0.0, heading: 'Docked' },
    treasure: { currentStatus: 'At Sea', currentLocation: 'Atlantic Ocean (north of Puerto Rico)', nextPort: 'Tortola, BVI', lat: 19.65, lng: -66.40, nextLat: 18.42, nextLng: -64.62, pastStops: [{ name: 'Port Canaveral, FL', lat: 28.41, lng: -80.60 }], pastRoute: [[28.41, -80.60], [28.10, -78.60], [26.90, -75.40], [24.60, -71.80], [21.90, -68.90], [19.65, -66.40]], nextRoute: [[19.65, -66.40], [19.10, -65.45], [18.70, -64.85], [18.42, -64.62]], speedKnots: 20.1, heading: 'SE' },
    destiny: { currentStatus: 'Embarkation Day', currentLocation: 'Port Everglades, Fort Lauderdale', nextPort: 'Disney Lookout Cay', lat: 26.09, lng: -80.12, nextLat: 24.63, nextLng: -76.16, pastStops: [{ name: 'Port Everglades (Start)', lat: 26.09, lng: -80.12 }], pastRoute: [[26.09, -80.12]], nextRoute: [[26.09, -80.12], [25.85, -79.25], [25.45, -78.15], [24.85, -77.15], [24.48, -76.45], [24.63, -76.16]], speedKnots: 0.0, heading: 'Terminal 4' },
    adventure: { currentStatus: 'At Sea', currentLocation: 'Singapore Strait', nextPort: 'Marina Bay, Singapore', lat: 1.18, lng: 103.85, nextLat: 1.27, nextLng: 103.86, pastStops: [{ name: 'Marina Bay, Singapore (Start)', lat: 1.27, lng: 103.86 }, { name: 'Malacca Strait At Sea', lat: 1.85, lng: 102.60 }], pastRoute: [[1.27, 103.86], [1.18, 103.75], [1.20, 103.48], [1.45, 103.10], [1.85, 102.60], [1.42, 103.12], [1.19, 103.52], [1.18, 103.85]], nextRoute: [[1.18, 103.85], [1.21, 103.88], [1.27, 103.86]], speedKnots: 15.8, heading: 'E' }
  },
  cruisePrices: {
    'wish-4n-bahamas': { pricePerPerson: 1165, deltaYesterday: -15, low30d: 1140 },
    'destiny-5n-doubledip': { pricePerPerson: 1540, deltaYesterday: 20, low30d: 1490 },
    'dream-4n-bahamas': { pricePerPerson: 1045, deltaYesterday: -35, low30d: 1020 },
    'treasure-7n-eastern': { pricePerPerson: 2390, deltaYesterday: 0, low30d: 2340 },
    'fantasy-7n-western': { pricePerPerson: 2135, deltaYesterday: -45, low30d: 2110 },
    'wonder-7n-alaska': { pricePerPerson: 2680, deltaYesterday: 40, low30d: 2590 },
    'magic-7n-med': { pricePerPerson: 2955, deltaYesterday: -25, low30d: 2910 },
    'adventure-4n-singapore': { pricePerPerson: 920, deltaYesterday: -30, low30d: 890 }
  }
};

// Utility helpers for time math
function parseTimeToMins(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function formatMinsTo12h(totalMins) {
  let mins = ((totalMins % 1440) + 1440) % 1440;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

function addDaysISO(iso, deltaDays) {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

function formatShortDate(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// Compute flight timing safety relative to a cruise
function evaluateOutboundFlight(flight, cruise) {
  const port = HOMEPORT_INFO[cruise.airportCode];
  if (flight.dayOffset <= -1) {
    const label = flight.dayOffset === -1 ? '1 day early' : `${Math.abs(flight.dayOffset)} days early`;
    return {
      status: 'safe',
      badge: 'Recommended Buffer',
      detail: `Arrives ${label} — sleep comfortably near the port with zero delay anxiety.`
    };
  }
  const allAboardMins = parseTimeToMins(cruise.allAboardTime);
  const arrivalMins = parseTimeToMins(flight.arriveTime);
  const totalGroundMins = port.baggageMins + port.transferMins + port.portCheckInMins;
  const estimatedAtShipMins = arrivalMins + totalGroundMins;
  const bufferMins = allAboardMins - estimatedAtShipMins;

  if (bufferMins >= 150) {
    return {
      status: 'safe',
      badge: `Safe · +${formatDuration(bufferMins)} cushion`,
      detail: `Est. at terminal by ${formatMinsTo12h(estimatedAtShipMins)} (after ~${totalGroundMins} min bags + transfer). Still watch morning weather.`
    };
  } else if (bufferMins >= 60) {
    return {
      status: 'tight',
      badge: `Tight · +${formatDuration(bufferMins)} cushion`,
      detail: `Est. at terminal by ${formatMinsTo12h(estimatedAtShipMins)}. Any modest flight delay could put boarding at risk.`
    };
  } else {
    const diffText = bufferMins >= 0 ? `only ${bufferMins}m cushion` : `misses all-aboard by ${Math.abs(bufferMins)}m`;
    return {
      status: 'risky',
      badge: `Risky · ${diffText}`,
      detail: `All aboard is ${formatMinsTo12h(allAboardMins)}, and ~${totalGroundMins} min is needed from landing to terminal.`
    };
  }
}

function evaluateReturnFlight(flight, cruise) {
  const port = HOMEPORT_INFO[cruise.airportCode];
  if (flight.dayOffset >= 1) {
    return {
      status: 'safe',
      badge: 'Relaxed Extra Night',
      detail: `Departs ${flight.dayOffset} day after debarking — zero morning rush.`
    };
  }
  const depMins = parseTimeToMins(flight.departTime);
  const earliestMins = parseTimeToMins(port.earliestSafeReturn);
  const idealMins = parseTimeToMins(port.idealReturnAfter);

  if (depMins >= idealMins) {
    return {
      status: 'safe',
      badge: 'Ideal Return Time',
      detail: `Departs comfortably after the recommended ${formatMinsTo12h(idealMins)} window.`
    };
  } else if (depMins >= earliestMins) {
    return {
      status: 'tight',
      badge: 'Tight Debarkation',
      detail: `Do express walk-off carrying your own luggage to make ${formatMinsTo12h(depMins)} comfortably.`
    };
  } else {
    return {
      status: 'risky',
      badge: 'Too Early to Make',
      detail: `Earliest recommended departure from ${port.airportCode} is ${formatMinsTo12h(earliestMins)} after customs & transfer.`
    };
  }
}

// Deterministic realistic sample flights matched to origin -> homeport
function getFlightsForCruise(cruise, originCode) {
  const origin = ORIGIN_AIRPORTS.find(a => a.code === originCode) || ORIGIN_AIRPORTS[0];
  const dest = cruise.airportCode;
  const durKey = `flightMins${dest}`;
  const baseDur = origin[durKey] || 180;
  const baseFare = dest === 'SIN' ? 980 : dest === 'BCN' ? 760 : dest === 'YVR' ? 390 : dest === 'FLL' ? 275 : 260;
  const fare = Math.round(baseFare * origin.fareFactor);
  const isIntl = dest === 'BCN' || dest === 'SIN';

  const makeArrive = (depHHMM, durationMins, dayPlus = 0) => {
    const depM = parseTimeToMins(depHHMM);
    const tzAdjust = dest === 'SIN' ? 840 : dest === 'BCN' ? 360 : (origin.region === 'West' && (dest === 'MCO' || dest === 'FLL') ? 180 : 0);
    const raw = depM + durationMins + tzAdjust;
    const arrivesNextDay = raw >= 1440 || dayPlus > 0;
    const hh = Math.floor(((raw % 1440) + 1440) % 1440 / 60);
    const mm = ((raw % 1440) + 1440) % 60;
    return {
      time: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`,
      plusOne: arrivesNextDay
    };
  };

  const outbound = [];
  if (isIntl) {
    const d2 = addDaysISO(cruise.sailDate, -2);
    const d1 = addDaysISO(cruise.sailDate, -1);
    const a1 = makeArrive('17:15', baseDur, 1);
    const a2 = makeArrive('20:30', baseDur + 15, 1);
    const a3 = makeArrive('21:45', baseDur + 155, 1);
    outbound.push(
      {
        id: `out-${originCode}-${dest}-1`,
        airline: 'Delta',
        flightNum: 'DL 164',
        origin: originCode,
        dest,
        date: d2,
        dayOffset: -1,
        departTime: '17:15',
        arriveTime: a1.time,
        durationMins: baseDur,
        stops: 'Nonstop',
        price: fare + 60,
        note: 'Overnight flight — lands morning of day before sailing (best buffer for Europe!)'
      },
      {
        id: `out-${originCode}-${dest}-2`,
        airline: 'United',
        flightNum: 'UA 769',
        origin: originCode,
        dest,
        date: d2,
        dayOffset: -1,
        departTime: '20:30',
        arriveTime: a2.time,
        durationMins: baseDur + 15,
        stops: 'Nonstop',
        price: fare,
        note: 'Land mid-day before embarkation; drop bags & beat jet lag.'
      },
      {
        id: `out-${originCode}-${dest}-3`,
        airline: 'Iberia',
        flightNum: 'IB 6274',
        origin: originCode,
        dest,
        date: d1,
        dayOffset: 0,
        departTime: '21:45',
        arriveTime: a3.time,
        durationMins: baseDur + 155,
        stops: '1 stop (MAD)',
        price: fare - 85,
        note: 'Cheaper overnight connecting flight landing on sail day.'
      }
    );
  } else {
    const dayBefore = addDaysISO(cruise.sailDate, -1);
    const sailDay = cruise.sailDate;

    const dbAm = makeArrive('10:20', baseDur);
    const dbPm = makeArrive('16:40', baseDur);
    const sdEarly = makeArrive('06:30', baseDur);
    const sdMid = makeArrive('09:45', baseDur);
    const sdLate = makeArrive('12:35', baseDur + 95);

    outbound.push(
      {
        id: `out-${originCode}-${dest}-1`,
        airline: 'Delta',
        flightNum: `DL ${1140 + originCode.charCodeAt(0)}`,
        origin: originCode,
        dest,
        date: dayBefore,
        dayOffset: -1,
        departTime: '10:20',
        arriveTime: dbAm.time,
        durationMins: baseDur,
        stops: 'Nonstop',
        price: fare + 25,
        note: 'Fly in a full day early — explore the port area or Disney Springs.'
      },
      {
        id: `out-${originCode}-${dest}-2`,
        airline: 'Southwest',
        flightNum: `WN ${2410 + dest.charCodeAt(0)}`,
        origin: originCode,
        dest,
        date: dayBefore,
        dayOffset: -1,
        departTime: '16:40',
        arriveTime: dbPm.time,
        durationMins: baseDur,
        stops: 'Nonstop',
        price: fare - 20,
        note: 'Work/school-friendly afternoon flight day before sailing.'
      },
      {
        id: `out-${originCode}-${dest}-3`,
        airline: 'JetBlue',
        flightNum: `B6 ${652 + originCode.charCodeAt(1)}`,
        origin: originCode,
        dest,
        date: sailDay,
        dayOffset: 0,
        departTime: '06:30',
        arriveTime: sdEarly.time,
        durationMins: baseDur,
        stops: 'Nonstop',
        price: fare - 10,
        note: 'Earliest sail-day nonstop — solid option if you cannot take an extra day off.'
      },
      {
        id: `out-${originCode}-${dest}-4`,
        airline: 'American',
        flightNum: `AA ${1822 + originCode.charCodeAt(2)}`,
        origin: originCode,
        dest,
        date: sailDay,
        dayOffset: 0,
        departTime: '09:45',
        arriveTime: sdMid.time,
        durationMins: baseDur,
        stops: 'Nonstop',
        price: fare - 35,
        note: 'Saves money, but monitor closely against cruise all-aboard.'
      },
      {
        id: `out-${originCode}-${dest}-5`,
        airline: 'United',
        flightNum: `UA ${908 + dest.charCodeAt(1)}`,
        origin: originCode,
        dest,
        date: sailDay,
        dayOffset: 0,
        departTime: '12:35',
        arriveTime: sdLate.time,
        durationMins: baseDur + 95,
        stops: '1 stop',
        price: fare - 70,
        note: 'Budget 1-stop fare — shown so you can see why it is risky.'
      }
    );
  }

  // Return flights
  const retDay = cruise.returnDate;
  const nextDay = addDaysISO(cruise.returnDate, 1);
  const retTz = dest === 'SIN' ? -840 : dest === 'BCN' ? -360 : (origin.region === 'West' && (dest === 'MCO' || dest === 'FLL') ? -180 : 0);
  const makeRetArrive = (depHHMM, durationMins) => {
    const raw = parseTimeToMins(depHHMM) + durationMins + retTz;
    const hh = Math.floor(((raw % 1440) + 1440) % 1440 / 60);
    const mm = ((raw % 1440) + 1440) % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };

  const returns = [
    {
      id: `ret-${dest}-${originCode}-1`,
      airline: 'American',
      flightNum: `AA ${2044 + dest.charCodeAt(0)}`,
      origin: dest,
      dest: originCode,
      date: retDay,
      dayOffset: 0,
      departTime: '09:40',
      arriveTime: makeRetArrive('09:40', baseDur),
      durationMins: baseDur,
      stops: 'Nonstop',
      price: fare - 30,
      note: 'Tempting early fare — typically too risky after debarkation & customs.'
    },
    {
      id: `ret-${dest}-${originCode}-2`,
      airline: 'Southwest',
      flightNum: `WN ${1788 + originCode.charCodeAt(0)}`,
      origin: dest,
      dest: originCode,
      date: retDay,
      dayOffset: 0,
      departTime: dest === 'BCN' ? '12:15' : '11:45',
      arriveTime: makeRetArrive(dest === 'BCN' ? '12:15' : '11:45', baseDur),
      durationMins: baseDur,
      stops: 'Nonstop',
      price: fare - 5,
      note: 'Works best with Express Walk-Off carrying your own bags off the ship.'
    },
    {
      id: `ret-${dest}-${originCode}-3`,
      airline: 'Delta',
      flightNum: `DL ${1520 + originCode.charCodeAt(1)}`,
      origin: dest,
      dest: originCode,
      date: retDay,
      dayOffset: 0,
      departTime: dest === 'BCN' ? '14:40' : '13:55',
      arriveTime: makeRetArrive(dest === 'BCN' ? '14:40' : '13:55', baseDur),
      durationMins: baseDur,
      stops: 'Nonstop',
      price: fare + 20,
      note: 'Zero-stress post-cruise sweet spot with relaxed breakfast onboard.'
    },
    {
      id: `ret-${dest}-${originCode}-4`,
      airline: 'JetBlue',
      flightNum: `B6 ${812 + dest.charCodeAt(2)}`,
      origin: dest,
      dest: originCode,
      date: nextDay,
      dayOffset: 1,
      departTime: '11:10',
      arriveTime: makeRetArrive('11:10', baseDur),
      durationMins: baseDur,
      stops: 'Nonstop',
      price: fare - 15,
      note: 'Add a bonus night in the port city and fly home refreshed the next day.'
    }
  ];

  // Ensure every outbound flight has a clear evaluation
  return {
    outbound: outbound.map(f => ({ ...f, eval: evaluateOutboundFlight(f, cruise) })),
    returns: returns.map(f => ({ ...f, eval: evaluateReturnFlight(f, cruise) }))
  };
}
