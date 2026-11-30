-- ============================================================================
-- StayScape - Smart Hotel Booking Platform
-- Curated Sample Seed Data (5 Indian Destinations, Rooms, Amenities, Places)
-- ============================================================================

USE stayscape_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE favourites;
TRUNCATE TABLE nearby_places;
TRUNCATE TABLE bookings;
TRUNCATE TABLE hotel_amenities;
TRUNCATE TABLE hotel_images;
TRUNCATE TABLE rooms;
TRUNCATE TABLE hotels;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. HOTELS
-- ----------------------------------------------------------------------------
INSERT INTO hotels (id, name, location, address, description, image_url, rating) VALUES
(1, 'The Harbour Crest Colaba', 'Mumbai',
 '14 Apollo Bunder Road, Colaba, Mumbai, Maharashtra 400001',
 'Overlooking the Arabian Sea near the Gateway of India, The Harbour Crest blends classic heritage arches with serene coastal suites, rooftop dining, and curated city concierge experiences.',
 '/images/hotels/mumbai.svg', 4.8),

(2, 'Azure Palm Resort & Spa', 'Goa',
 'Fort Aguada Road, Candolim, North Goa, Goa 403515',
 'Set amidst swaying coconut palms steps from Candolim Beach, Azure Palm offers sunlit coastal villas, a lagoon infinity pool, Ayurvedic spa rituals, and vibrant Goan seafood dining.',
 '/images/hotels/goa.svg', 4.7),

(3, 'Sahyadri Courtyard Hotel', 'Pune',
 '28 Lane 7, Koregaon Park, Pune, Maharashtra 411001',
 'A tranquil urban sanctuary tucked into tree-lined Koregaon Park, ideal for both business travelers and weekend escapes with leafy courtyards, artisanal coffee lounges, and fast airport access.',
 '/images/hotels/pune.svg', 4.6),

(4, 'Surya Mahal Heritage Haveli', 'Jaipur',
 '102 Sawai Ram Singh Road, C-Scheme, Jaipur, Rajasthan 302001',
 'Crafted in warm sandstone with hand-carved jharokha balconies and tranquil lotus courtyards, Surya Mahal invites guests into royal Rajasthani hospitality minutes from the Pink City.',
 '/images/hotels/jaipur.svg', 4.9),

(5, 'Cedar Mist Alpine Retreat', 'Manali',
 'Club House Road, Old Manali, Himachal Pradesh 175131',
 'Framed by towering deodar cedars and snow-dusted Himalayan peaks, Cedar Mist features timber-clad chalets, crackling hearth lounges, and sweeping Beas valley balconies.',
 '/images/hotels/manali.svg', 4.7);

-- ----------------------------------------------------------------------------
-- 2. HOTEL GALLERY IMAGES (Multiple photos per hotel)
-- ----------------------------------------------------------------------------
INSERT INTO hotel_images (hotel_id, image_url, caption, display_order) VALUES
(1, '/images/hotels/mumbai.svg', 'Harbour Crest Seafront Facade', 1),
(1, '/images/hotels/gallery-suite.svg', 'Deluxe Sea View Suite', 2),
(1, '/images/hotels/gallery-dining.svg', 'Apollo Rooftop Dining', 3),
(1, '/images/hotels/gallery-lobby.svg', 'Grand Heritage Lobby', 4),

(2, '/images/hotels/goa.svg', 'Candolim Palm Courtyard', 1),
(2, '/images/hotels/gallery-pool.svg', 'Lagoon Infinity Pool', 2),
(2, '/images/hotels/gallery-suite.svg', 'Coastal Garden Villa', 3),
(2, '/images/hotels/gallery-dining.svg', 'Breeze Cabana Grill', 4),

(3, '/images/hotels/pune.svg', 'Koregaon Park Exterior', 1),
(3, '/images/hotels/gallery-lobby.svg', 'Botanical Atrium Lounge', 2),
(3, '/images/hotels/gallery-suite.svg', 'Executive Park Room', 3),
(3, '/images/hotels/gallery-pool.svg', 'Terrace Lap Pool', 4),

(4, '/images/hotels/jaipur.svg', 'Sandstone Haveli Courtyard', 1),
(4, '/images/hotels/gallery-suite.svg', 'Royal Heritage Chamber', 2),
(4, '/images/hotels/gallery-dining.svg', 'Darbar Courtyard Dining', 3),
(4, '/images/hotels/gallery-pool.svg', 'Lotus Pool Terrace', 4),

(5, '/images/hotels/manali.svg', 'Deodar Valley Chalet View', 1),
(5, '/images/hotels/gallery-suite.svg', 'Himalayan Pine Suite', 2),
(5, '/images/hotels/gallery-lobby.svg', 'Fireside Timber Lounge', 3),
(5, '/images/hotels/gallery-dining.svg', 'Mountain Deck Cafe', 4);

-- ----------------------------------------------------------------------------
-- 3. ROOMS (One curated room category per hotel with realistic inventory)
-- ----------------------------------------------------------------------------
INSERT INTO rooms (id, hotel_id, room_category, price_per_night, total_rooms, capacity, description) VALUES
(1, 1, 'Deluxe Sea View Suite', 8500.00, 5, 3,
 '420 sq.ft sunlit corner suite with Arabian Sea views, king bed, teak work desk, espresso bar, and marble rain shower.'),
(2, 2, 'Coastal Garden Villa', 7200.00, 6, 3,
 '480 sq.ft private verandah villa overlooking tropical palms with king bedding, soaking tub, and poolside lounging access.'),
(3, 3, 'Executive Courtyard Room', 5400.00, 8, 2,
 '340 sq.ft contemporary room facing the bamboo courtyard with ergonomic workspace, orthopedic queen bed, and high-speed Wi-Fi.'),
(4, 4, 'Royal Heritage Chamber', 6800.00, 5, 3,
 '440 sq.ft restored sandstone suite featuring traditional fresco motifs, four-poster king bed, and private jharokha seating.'),
(5, 5, 'Himalayan Pine Chalet', 4900.00, 4, 4,
 '460 sq.ft warm cedarwood chalet with panoramic valley balcony, heated floors, tea kettle, and plush alpine bedding.');

-- ----------------------------------------------------------------------------
-- 4. HOTEL AMENITIES
-- ----------------------------------------------------------------------------
INSERT INTO hotel_amenities (hotel_id, amenity_name) VALUES
(1, 'High-Speed Wi-Fi'), (1, 'Rooftop Pool'), (1, 'Sea View Dining'), (1, 'Fitness Center'), (1, 'Complimentary Breakfast'), (1, 'Airport Shuttle'),
(2, 'High-Speed Wi-Fi'), (2, 'Lagoon Swimming Pool'), (2, 'Ayurvedic Spa'), (2, 'Beach Access'), (2, 'Complimentary Breakfast'), (2, 'Free Parking'),
(3, 'High-Speed Wi-Fi'), (3, 'Fitness Center'), (3, 'Business Lounge'), (3, 'All-Day Restaurant'), (3, 'Complimentary Breakfast'), (3, 'Free Parking'),
(4, 'High-Speed Wi-Fi'), (4, 'Heritage Courtyard Pool'), (4, 'Ayurvedic Spa'), (4, 'Rajasthani Dining'), (4, 'Complimentary Breakfast'), (4, 'Cultural Evenings'),
(5, 'High-Speed Wi-Fi'), (5, 'Heated Mountain Lounge'), (5, 'Bonfire Terrace'), (5, 'Organic Cafe'), (5, 'Complimentary Breakfast'), (5, 'Free Parking');

-- ----------------------------------------------------------------------------
-- 5. NEARBY PLACES (6 curated places per hotel across all 5 categories)
-- ----------------------------------------------------------------------------

-- Hotel 1: Mumbai
INSERT INTO nearby_places (hotel_id, name, category, description, approximate_distance_km, estimated_travel_time, image_url, address) VALUES
(1, 'Gateway of India', 'ATTRACTIONS',
 'Iconic waterfront basalt arch monument overlooking Mumbai Harbour with ferry departures toward Elephanta Island.',
 0.40, '~5 min walk', '/images/places/attraction.svg', 'Apollo Bandar, Colaba, Mumbai 400001'),
(1, 'Marine Drive Promenade', 'ATTRACTIONS',
 'Sweeping 3.6 km coastal boulevard famous for golden-hour sea breezes and Art Deco skyline views.',
 2.10, '~10 min drive', '/images/places/attraction.svg', 'Netaji Subhash Chandra Bose Rd, Marine Drive, Mumbai'),
(1, 'Leopold Cafe & Bar', 'RESTAURANTS',
 'Historic Colaba landmark serving classic Mumbai-style Continental platters, grills, and fresh cold brews.',
 0.35, '~4 min walk', '/images/places/restaurant.svg', 'SB Singh Road, Colaba Causeway, Mumbai 400001'),
(1, 'Colaba Causeway Market', 'SHOPPING',
 'Vibrant heritage street market packed with handcrafted jewelry, leather goods, books, and boutique curios.',
 0.50, '~6 min walk', '/images/places/shopping.svg', 'Shahid Bhagat Singh Rd, Colaba, Mumbai 400005'),
(1, 'Chhatrapati Shivaji Maharaj Terminus', 'TRANSPORT',
 'UNESCO World Heritage Victorian-Gothic railway hub connecting suburban lines and long-distance trains.',
 2.80, '~12 min drive', '/images/places/transport.svg', 'Fort, Mumbai, Maharashtra 400001'),
(1, 'Apollo Pharmacy & Travel Clinic', 'ESSENTIALS',
 '24-hour pharmacy and wellness clinic stocking travel medicines, first-aid supplies, and hydration essentials.',
 0.45, '~5 min walk', '/images/places/essentials.svg', 'Arthur Bunder Rd, Colaba, Mumbai 400005');

-- Hotel 2: Goa
INSERT INTO nearby_places (hotel_id, name, category, description, approximate_distance_km, estimated_travel_time, image_url, address) VALUES
(2, 'Candolim Beach', 'ATTRACTIONS',
 'Wide golden shoreline fringed with dunes and calm morning waves ideal for sunrise walks and water sports.',
 0.60, '~7 min walk', '/images/places/attraction.svg', 'Candolim Beach Rd, North Goa 403515'),
(2, 'Fort Aguada', 'ATTRACTIONS',
 '17th-century Portuguese sea fort and lighthouse perched above Sinquerim headland with sweeping ocean vistas.',
 3.20, '~10 min drive', '/images/places/attraction.svg', 'Fort Aguada Rd, Aguada Fort Area, Candolim, Goa'),
(2, 'Fisherman''s Wharf Coastal Kitchen', 'RESTAURANTS',
 'Breezy open-air seafood spot famed for Goan prawn curry, butter-garlic calamari, and bebinca dessert.',
 1.40, '~6 min drive', '/images/places/restaurant.svg', 'Main Candolim-Calangute Rd, Goa 403515'),
(2, 'Calangute Craft Bazaar', 'SHOPPING',
 'Colorful coastal market offering resort wear, cashew specialties, handwoven baskets, and shell crafts.',
 2.60, '~9 min drive', '/images/places/shopping.svg', 'Calangute Market Square, North Goa 403516'),
(2, 'Mapusa Intercity Bus Stand', 'TRANSPORT',
 'Major North Goa transit terminal linking coastal beaches with Panaji, Margao, and regional coaches.',
 10.50, '~25 min drive', '/images/places/transport.svg', 'Market Rd, Mapusa, Goa 403507'),
(2, 'Candolim Medical & 24x7 ATM Hub', 'ESSENTIALS',
 'Convenient coastal medical store, multi-bank ATM plaza, and general travel mart on Fort Aguada Road.',
 0.50, '~6 min walk', '/images/places/essentials.svg', 'Opp. Newton''s Super Market, Candolim, Goa 403515');

-- Hotel 3: Pune
INSERT INTO nearby_places (hotel_id, name, category, description, approximate_distance_km, estimated_travel_time, image_url, address) VALUES
(3, 'Osho Teerth Park', 'ATTRACTIONS',
 'Serene Japanese-inspired Zen garden woven around bamboo groves, stone bridges, and quiet water streams.',
 0.80, '~9 min walk', '/images/places/attraction.svg', 'Lane 2, Koregaon Park, Pune 411001'),
(3, 'Aga Khan Palace', 'ATTRACTIONS',
 '1892 Italian-arched heritage monument set across lush manicured lawns with a Freedom Movement museum.',
 2.90, '~11 min drive', '/images/places/attraction.svg', 'Nagar Road, Samrat Ashok Rd, Pune 411006'),
(3, 'Malaka Spice', 'RESTAURANTS',
 'Beloved Koregaon Park courtyard restaurant celebrated for Southeast Asian curries, dim sum, and fresh salads.',
 0.45, '~5 min walk', '/images/places/restaurant.svg', 'Lane 5, Koregaon Park, Pune 411001'),
(3, 'Phoenix Marketcity Viman Nagar', 'SHOPPING',
 'Premier indoor lifestyle mall featuring national apparel brands, multiplex cinema, and gourmet food hall.',
 4.80, '~16 min drive', '/images/places/shopping.svg', 'S. No. 207, Viman Nagar Rd, Pune 411014'),
(3, 'Pune Junction Railway Station', 'TRANSPORT',
 'Central rail hub providing express connectivity to Mumbai, Bengaluru, and intercity Maharashtra routes.',
 3.60, '~14 min drive', '/images/places/transport.svg', 'Station Rd, Agarkar Nagar, Pune 411001'),
(3, 'Ruby Hall Clinic & Pharmacy', 'ESSENTIALS',
 'Multi-specialty hospital and 24-hour pharmacy located just minutes west of Koregaon Park.',
 2.20, '~9 min drive', '/images/places/essentials.svg', '40 Sassoon Road, Sangamvadi, Pune 411001');

-- Hotel 4: Jaipur
INSERT INTO nearby_places (hotel_id, name, category, description, approximate_distance_km, estimated_travel_time, image_url, address) VALUES
(4, 'Hawa Mahal (Palace of Winds)', 'ATTRACTIONS',
 'Iconic five-story pink sandstone facade featuring 953 latticed jharokha windows in the heart of the Old City.',
 3.40, '~14 min drive', '/images/places/attraction.svg', 'Hawa Mahal Rd, Badi Choupad, Jaipur 302002'),
(4, 'City Palace & Jantar Mantar', 'ATTRACTIONS',
 'Royal Rajput courtyard complex, textile museum, and UNESCO astronomical observatory built in 1734.',
 3.70, '~15 min drive', '/images/places/attraction.svg', 'Tulsi Marg, Gangori Bazaar, Jaipur 302002'),
(4, 'Laxmi Mishtan Bhandar (LMB)', 'RESTAURANTS',
 'Legendary Jaipur culinary institution known for Rajasthani dal baati churma, kachoris, and saffron ghewar.',
 3.10, '~12 min drive', '/images/places/restaurant.svg', 'Johari Bazar Rd, Bapu Bazar, Jaipur 302003'),
(4, 'Johari & Bapu Bazaar', 'SHOPPING',
 'Bustling pink-walled markets famous for block-printed textiles, mojari footwear, lac bangles, and gemstones.',
 2.90, '~11 min drive', '/images/places/shopping.svg', 'Johari Bazar, Pink City, Jaipur 302003'),
(4, 'Jaipur Junction Railway Station', 'TRANSPORT',
 'Main rail terminal connecting Palace on Wheels, Shatabdi Express, and Delhi-Agra tourist trains.',
 3.80, '~13 min drive', '/images/places/transport.svg', 'Station Rd, Gopalbari, Jaipur 302006'),
(4, 'SMS Hospital & C-Scheme Pharmacy', 'ESSENTIALS',
 'Major medical center and round-the-clock pharmacy plaza situated adjacent to Ram Niwas Garden.',
 1.30, '~6 min drive', '/images/places/essentials.svg', 'Jawahar Lal Nehru Marg, Jaipur 302004');

-- Hotel 5: Manali
INSERT INTO nearby_places (hotel_id, name, category, description, approximate_distance_km, estimated_travel_time, image_url, address) VALUES
(5, 'Hadimba Devi Temple', 'ATTRACTIONS',
 '16th-century pagoda-style cedarwood temple nestled inside the peaceful Dhungri Van Vihar deodar forest.',
 1.60, '~7 min drive', '/images/places/attraction.svg', 'Old Manali Rd, Dhungri Village, Manali 175131'),
(5, 'Jogini Waterfall Trail', 'ATTRACTIONS',
 'Scenic alpine footpath weaving past apple orchards and Vashisht shrines to a cascading Himalayan waterfall.',
 4.90, '~18 min drive', '/images/places/attraction.svg', 'Vashisht Village Trail, Manali, HP 175103'),
(5, 'Cafe 1947 Riverside', 'RESTAURANTS',
 'Cozy Manalsu riverfront bistro serving wood-fired pizzas, Himalayan trout, hot spiced cider, and acoustic evenings.',
 0.55, '~6 min walk', '/images/places/restaurant.svg', 'Near Nehru Kund Bridge, Old Manali 175131'),
(5, 'Mall Road Tibetan Market', 'SHOPPING',
 'Lively mountain promenade lined with Kullu woollen shawls, handcrafted sweaters, dry fruits, and souvenirs.',
 2.10, '~9 min drive', '/images/places/shopping.svg', 'The Mall, Model Town, Manali 175131'),
(5, 'Manali Volvo & ISBT Bus Stand', 'TRANSPORT',
 'Primary Himalayan coach terminal for overnight Volvo departures to Delhi, Chandigarh, and Shimla.',
 2.50, '~10 min drive', '/images/places/transport.svg', 'NH-3, Model Town, Manali 175131'),
(5, 'Mission Hospital & Mall Pharmacy', 'ESSENTIALS',
 'Trusted mountain healthcare center, altitude medicine pharmacy, and ATM cluster near Mall Road.',
 2.20, '~9 min drive', '/images/places/essentials.svg', 'Circuit House Rd, Manali, HP 175131');
