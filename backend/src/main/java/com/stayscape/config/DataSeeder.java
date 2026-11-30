package com.stayscape.config;

import com.stayscape.entity.*;
import com.stayscape.repository.HotelRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds the 5 curated Indian destinations, rooms, amenities, gallery images,
 * and Smart Stay Companion nearby places when the database starts empty
 * (e.g., H2 test runs or fresh Hibernate auto-DDL setups).
 * When MySQL is initialized via database/seed.sql, hotelRepository.count() > 0,
 * so this runner safely skips seeding.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final HotelRepository hotelRepository;

    public DataSeeder(HotelRepository hotelRepository) {
        this.hotelRepository = hotelRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (hotelRepository.count() > 0) {
            return;
        }

        Hotel mumbai = buildHotel(
                "The Harbour Crest Colaba", "Mumbai",
                "14 Apollo Bunder Road, Colaba, Mumbai, Maharashtra 400001",
                "Overlooking the Arabian Sea near the Gateway of India, The Harbour Crest blends classic heritage arches with serene coastal suites, rooftop dining, and curated city concierge experiences.",
                "/images/hotels/mumbai.svg", "4.8",
                "Deluxe Sea View Suite", "8500.00", 5, 3,
                "420 sq.ft sunlit corner suite with Arabian Sea views, king bed, teak work desk, espresso bar, and marble rain shower.",
                List.of("High-Speed Wi-Fi", "Rooftop Pool", "Sea View Dining", "Fitness Center", "Complimentary Breakfast", "Airport Shuttle"),
                List.of(
                        image("/images/hotels/mumbai.svg", "Harbour Crest Seafront Facade", 1),
                        image("/images/hotels/gallery-suite.svg", "Deluxe Sea View Suite", 2),
                        image("/images/hotels/gallery-dining.svg", "Apollo Rooftop Dining", 3),
                        image("/images/hotels/gallery-lobby.svg", "Grand Heritage Lobby", 4)
                ),
                List.of(
                        place("Gateway of India", PlaceCategory.ATTRACTIONS, "Iconic waterfront basalt arch monument overlooking Mumbai Harbour with ferry departures toward Elephanta Island.", "0.40", "~5 min walk", "/images/places/attraction.svg", "Apollo Bandar, Colaba, Mumbai 400001"),
                        place("Marine Drive Promenade", PlaceCategory.ATTRACTIONS, "Sweeping 3.6 km coastal boulevard famous for golden-hour sea breezes and Art Deco skyline views.", "2.10", "~10 min drive", "/images/places/attraction.svg", "Netaji Subhash Chandra Bose Rd, Marine Drive, Mumbai"),
                        place("Leopold Cafe & Bar", PlaceCategory.RESTAURANTS, "Historic Colaba landmark serving classic Mumbai-style Continental platters, grills, and fresh cold brews.", "0.35", "~4 min walk", "/images/places/restaurant.svg", "SB Singh Road, Colaba Causeway, Mumbai 400001"),
                        place("Colaba Causeway Market", PlaceCategory.SHOPPING, "Vibrant heritage street market packed with handcrafted jewelry, leather goods, books, and boutique curios.", "0.50", "~6 min walk", "/images/places/shopping.svg", "Shahid Bhagat Singh Rd, Colaba, Mumbai 400005"),
                        place("Chhatrapati Shivaji Maharaj Terminus", PlaceCategory.TRANSPORT, "UNESCO World Heritage Victorian-Gothic railway hub connecting suburban lines and long-distance trains.", "2.80", "~12 min drive", "/images/places/transport.svg", "Fort, Mumbai, Maharashtra 400001"),
                        place("Apollo Pharmacy & Travel Clinic", PlaceCategory.ESSENTIALS, "24-hour pharmacy and wellness clinic stocking travel medicines, first-aid supplies, and hydration essentials.", "0.45", "~5 min walk", "/images/places/essentials.svg", "Arthur Bunder Rd, Colaba, Mumbai 400005")
                )
        );

        Hotel goa = buildHotel(
                "Azure Palm Resort & Spa", "Goa",
                "Fort Aguada Road, Candolim, North Goa, Goa 403515",
                "Set amidst swaying coconut palms steps from Candolim Beach, Azure Palm offers sunlit coastal villas, a lagoon infinity pool, Ayurvedic spa rituals, and vibrant Goan seafood dining.",
                "/images/hotels/goa.svg", "4.7",
                "Coastal Garden Villa", "7200.00", 6, 3,
                "480 sq.ft private verandah villa overlooking tropical palms with king bedding, soaking tub, and poolside lounging access.",
                List.of("High-Speed Wi-Fi", "Lagoon Swimming Pool", "Ayurvedic Spa", "Beach Access", "Complimentary Breakfast", "Free Parking"),
                List.of(
                        image("/images/hotels/goa.svg", "Candolim Palm Courtyard", 1),
                        image("/images/hotels/gallery-pool.svg", "Lagoon Infinity Pool", 2),
                        image("/images/hotels/gallery-suite.svg", "Coastal Garden Villa", 3),
                        image("/images/hotels/gallery-dining.svg", "Breeze Cabana Grill", 4)
                ),
                List.of(
                        place("Candolim Beach", PlaceCategory.ATTRACTIONS, "Wide golden shoreline fringed with dunes and calm morning waves ideal for sunrise walks and water sports.", "0.60", "~7 min walk", "/images/places/attraction.svg", "Candolim Beach Rd, North Goa 403515"),
                        place("Fort Aguada", PlaceCategory.ATTRACTIONS, "17th-century Portuguese sea fort and lighthouse perched above Sinquerim headland with sweeping ocean vistas.", "3.20", "~10 min drive", "/images/places/attraction.svg", "Fort Aguada Rd, Aguada Fort Area, Candolim, Goa"),
                        place("Fisherman's Wharf Coastal Kitchen", PlaceCategory.RESTAURANTS, "Breezy open-air seafood spot famed for Goan prawn curry, butter-garlic calamari, and bebinca dessert.", "1.40", "~6 min drive", "/images/places/restaurant.svg", "Main Candolim-Calangute Rd, Goa 403515"),
                        place("Calangute Craft Bazaar", PlaceCategory.SHOPPING, "Colorful coastal market offering resort wear, cashew specialties, handwoven baskets, and shell crafts.", "2.60", "~9 min drive", "/images/places/shopping.svg", "Calangute Market Square, North Goa 403516"),
                        place("Mapusa Intercity Bus Stand", PlaceCategory.TRANSPORT, "Major North Goa transit terminal linking coastal beaches with Panaji, Margao, and regional coaches.", "10.50", "~25 min drive", "/images/places/transport.svg", "Market Rd, Mapusa, Goa 403507"),
                        place("Candolim Medical & 24x7 ATM Hub", PlaceCategory.ESSENTIALS, "Convenient coastal medical store, multi-bank ATM plaza, and general travel mart on Fort Aguada Road.", "0.50", "~6 min walk", "/images/places/essentials.svg", "Opp. Newton's Super Market, Candolim, Goa 403515")
                )
        );

        Hotel pune = buildHotel(
                "Sahyadri Courtyard Hotel", "Pune",
                "28 Lane 7, Koregaon Park, Pune, Maharashtra 411001",
                "A tranquil urban sanctuary tucked into tree-lined Koregaon Park, ideal for both business travelers and weekend escapes with leafy courtyards, artisanal coffee lounges, and fast airport access.",
                "/images/hotels/pune.svg", "4.6",
                "Executive Courtyard Room", "5400.00", 8, 2,
                "340 sq.ft contemporary room facing the bamboo courtyard with ergonomic workspace, orthopedic queen bed, and high-speed Wi-Fi.",
                List.of("High-Speed Wi-Fi", "Fitness Center", "Business Lounge", "All-Day Restaurant", "Complimentary Breakfast", "Free Parking"),
                List.of(
                        image("/images/hotels/pune.svg", "Koregaon Park Exterior", 1),
                        image("/images/hotels/gallery-lobby.svg", "Botanical Atrium Lounge", 2),
                        image("/images/hotels/gallery-suite.svg", "Executive Courtyard Room", 3),
                        image("/images/hotels/gallery-pool.svg", "Terrace Lap Pool", 4)
                ),
                List.of(
                        place("Osho Teerth Park", PlaceCategory.ATTRACTIONS, "Serene Japanese-inspired Zen garden woven around bamboo groves, stone bridges, and quiet water streams.", "0.80", "~9 min walk", "/images/places/attraction.svg", "Lane 2, Koregaon Park, Pune 411001"),
                        place("Aga Khan Palace", PlaceCategory.ATTRACTIONS, "1892 Italian-arched heritage monument set across lush manicured lawns with a Freedom Movement museum.", "2.90", "~11 min drive", "/images/places/attraction.svg", "Nagar Road, Samrat Ashok Rd, Pune 411006"),
                        place("Malaka Spice", PlaceCategory.RESTAURANTS, "Beloved Koregaon Park courtyard restaurant celebrated for Southeast Asian curries, dim sum, and fresh salads.", "0.45", "~5 min walk", "/images/places/restaurant.svg", "Lane 5, Koregaon Park, Pune 411001"),
                        place("Phoenix Marketcity Viman Nagar", PlaceCategory.SHOPPING, "Premier indoor lifestyle mall featuring national apparel brands, multiplex cinema, and gourmet food hall.", "4.80", "~16 min drive", "/images/places/shopping.svg", "S. No. 207, Viman Nagar Rd, Pune 411014"),
                        place("Pune Junction Railway Station", PlaceCategory.TRANSPORT, "Central rail hub providing express connectivity to Mumbai, Bengaluru, and intercity Maharashtra routes.", "3.60", "~14 min drive", "/images/places/transport.svg", "Station Rd, Agarkar Nagar, Pune 411001"),
                        place("Ruby Hall Clinic & Pharmacy", PlaceCategory.ESSENTIALS, "Multi-specialty hospital and 24-hour pharmacy located just minutes west of Koregaon Park.", "2.20", "~9 min drive", "/images/places/essentials.svg", "40 Sassoon Road, Sangamvadi, Pune 411001")
                )
        );

        Hotel jaipur = buildHotel(
                "Surya Mahal Heritage Haveli", "Jaipur",
                "102 Sawai Ram Singh Road, C-Scheme, Jaipur, Rajasthan 302001",
                "Crafted in warm sandstone with hand-carved jharokha balconies and tranquil lotus courtyards, Surya Mahal invites guests into royal Rajasthani hospitality minutes from the Pink City.",
                "/images/hotels/jaipur.svg", "4.9",
                "Royal Heritage Chamber", "6800.00", 5, 3,
                "440 sq.ft restored sandstone suite featuring traditional fresco motifs, four-poster king bed, and private jharokha seating.",
                List.of("High-Speed Wi-Fi", "Heritage Courtyard Pool", "Ayurvedic Spa", "Rajasthani Dining", "Complimentary Breakfast", "Cultural Evenings"),
                List.of(
                        image("/images/hotels/jaipur.svg", "Sandstone Haveli Courtyard", 1),
                        image("/images/hotels/gallery-suite.svg", "Royal Heritage Chamber", 2),
                        image("/images/hotels/gallery-dining.svg", "Darbar Courtyard Dining", 3),
                        image("/images/hotels/gallery-pool.svg", "Lotus Pool Terrace", 4)
                ),
                List.of(
                        place("Hawa Mahal (Palace of Winds)", PlaceCategory.ATTRACTIONS, "Iconic five-story pink sandstone facade featuring 953 latticed jharokha windows in the heart of the Old City.", "3.40", "~14 min drive", "/images/places/attraction.svg", "Hawa Mahal Rd, Badi Choupad, Jaipur 302002"),
                        place("City Palace & Jantar Mantar", PlaceCategory.ATTRACTIONS, "Royal Rajput courtyard complex, textile museum, and UNESCO astronomical observatory built in 1734.", "3.70", "~15 min drive", "/images/places/attraction.svg", "Tulsi Marg, Gangori Bazaar, Jaipur 302002"),
                        place("Laxmi Mishtan Bhandar (LMB)", PlaceCategory.RESTAURANTS, "Legendary Jaipur culinary institution known for Rajasthani dal baati churma, kachoris, and saffron ghewar.", "3.10", "~12 min drive", "/images/places/restaurant.svg", "Johari Bazar Rd, Bapu Bazar, Jaipur 302003"),
                        place("Johari & Bapu Bazaar", PlaceCategory.SHOPPING, "Bustling pink-walled markets famous for block-printed textiles, mojari footwear, lac bangles, and gemstones.", "2.90", "~11 min drive", "/images/places/shopping.svg", "Johari Bazar, Pink City, Jaipur 302003"),
                        place("Jaipur Junction Railway Station", PlaceCategory.TRANSPORT, "Main rail terminal connecting Palace on Wheels, Shatabdi Express, and Delhi-Agra tourist trains.", "3.80", "~13 min drive", "/images/places/transport.svg", "Station Rd, Gopalbari, Jaipur 302006"),
                        place("SMS Hospital & C-Scheme Pharmacy", PlaceCategory.ESSENTIALS, "Major medical center and round-the-clock pharmacy plaza situated adjacent to Ram Niwas Garden.", "1.30", "~6 min drive", "/images/places/essentials.svg", "Jawahar Lal Nehru Marg, Jaipur 302004")
                )
        );

        Hotel manali = buildHotel(
                "Cedar Mist Alpine Retreat", "Manali",
                "Club House Road, Old Manali, Himachal Pradesh 175131",
                "Framed by towering deodar cedars and snow-dusted Himalayan peaks, Cedar Mist features timber-clad chalets, crackling hearth lounges, and sweeping Beas valley balconies.",
                "/images/hotels/manali.svg", "4.7",
                "Himalayan Pine Chalet", "4900.00", 4, 4,
                "460 sq.ft warm cedarwood chalet with panoramic valley balcony, heated floors, tea kettle, and plush alpine bedding.",
                List.of("High-Speed Wi-Fi", "Heated Mountain Lounge", "Bonfire Terrace", "Organic Cafe", "Complimentary Breakfast", "Free Parking"),
                List.of(
                        image("/images/hotels/manali.svg", "Deodar Valley Chalet View", 1),
                        image("/images/hotels/gallery-suite.svg", "Himalayan Pine Chalet", 2),
                        image("/images/hotels/gallery-lobby.svg", "Fireside Timber Lounge", 3),
                        image("/images/hotels/gallery-dining.svg", "Mountain Deck Cafe", 4)
                ),
                List.of(
                        place("Hadimba Devi Temple", PlaceCategory.ATTRACTIONS, "16th-century pagoda-style cedarwood temple nestled inside the peaceful Dhungri Van Vihar deodar forest.", "1.60", "~7 min drive", "/images/places/attraction.svg", "Old Manali Rd, Dhungri Village, Manali 175131"),
                        place("Jogini Waterfall Trail", PlaceCategory.ATTRACTIONS, "Scenic alpine footpath weaving past apple orchards and Vashisht shrines to a cascading Himalayan waterfall.", "4.90", "~18 min drive", "/images/places/attraction.svg", "Vashisht Village Trail, Manali, HP 175103"),
                        place("Cafe 1947 Riverside", PlaceCategory.RESTAURANTS, "Cozy Manalsu riverfront bistro serving wood-fired pizzas, Himalayan trout, hot spiced cider, and acoustic evenings.", "0.55", "~6 min walk", "/images/places/restaurant.svg", "Near Nehru Kund Bridge, Old Manali 175131"),
                        place("Mall Road Tibetan Market", PlaceCategory.SHOPPING, "Lively mountain promenade lined with Kullu woollen shawls, handcrafted sweaters, dry fruits, and souvenirs.", "2.10", "~9 min drive", "/images/places/shopping.svg", "The Mall, Model Town, Manali 175131"),
                        place("Manali Volvo & ISBT Bus Stand", PlaceCategory.TRANSPORT, "Primary Himalayan coach terminal for overnight Volvo departures to Delhi, Chandigarh, and Shimla.", "2.50", "~10 min drive", "/images/places/transport.svg", "NH-3, Model Town, Manali 175131"),
                        place("Mission Hospital & Mall Pharmacy", PlaceCategory.ESSENTIALS, "Trusted mountain healthcare center, altitude medicine pharmacy, and ATM cluster near Mall Road.", "2.20", "~9 min drive", "/images/places/essentials.svg", "Circuit House Rd, Manali, HP 175131")
                )
        );

        hotelRepository.saveAll(List.of(mumbai, goa, pune, jaipur, manali));
    }

    private Hotel buildHotel(String name, String location, String address, String description,
                             String imageUrl, String rating,
                             String roomCategory, String price, int totalRooms, int capacity, String roomDescription,
                             List<String> amenityNames,
                             List<ImageSpec> imageSpecs,
                             List<PlaceSpec> placeSpecs) {
        Hotel hotel = new Hotel();
        hotel.setName(name);
        hotel.setLocation(location);
        hotel.setAddress(address);
        hotel.setDescription(description);
        hotel.setImageUrl(imageUrl);
        hotel.setRating(new BigDecimal(rating));

        Room room = new Room();
        room.setHotel(hotel);
        room.setRoomCategory(roomCategory);
        room.setPricePerNight(new BigDecimal(price));
        room.setTotalRooms(totalRooms);
        room.setCapacity(capacity);
        room.setDescription(roomDescription);
        hotel.getRooms().add(room);

        for (String amenityName : amenityNames) {
            HotelAmenity amenity = new HotelAmenity();
            amenity.setHotel(hotel);
            amenity.setAmenityName(amenityName);
            hotel.getAmenities().add(amenity);
        }

        for (ImageSpec spec : imageSpecs) {
            HotelImage img = new HotelImage();
            img.setHotel(hotel);
            img.setImageUrl(spec.url);
            img.setCaption(spec.caption);
            img.setDisplayOrder(spec.order);
            hotel.getImages().add(img);
        }

        for (PlaceSpec spec : placeSpecs) {
            NearbyPlace place = new NearbyPlace();
            place.setHotel(hotel);
            place.setName(spec.name);
            place.setCategory(spec.category);
            place.setDescription(spec.description);
            place.setApproximateDistanceKm(new BigDecimal(spec.distanceKm));
            place.setEstimatedTravelTime(spec.travelTime);
            place.setImageUrl(spec.imageUrl);
            place.setAddress(spec.address);
            hotel.getNearbyPlaces().add(place);
        }

        return hotel;
    }

    private ImageSpec image(String url, String caption, int order) {
        return new ImageSpec(url, caption, order);
    }

    private PlaceSpec place(String name, PlaceCategory category, String description,
                            String distanceKm, String travelTime, String imageUrl, String address) {
        return new PlaceSpec(name, category, description, distanceKm, travelTime, imageUrl, address);
    }

    private record ImageSpec(String url, String caption, int order) {
    }

    private record PlaceSpec(String name, PlaceCategory category, String description,
                             String distanceKm, String travelTime, String imageUrl, String address) {
    }
}
