package com.stayscape;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.stayscape.dto.BookingRequestDto;
import com.stayscape.dto.BookingResponseDto;
import com.stayscape.dto.FavouriteRequestDto;
import com.stayscape.entity.BookingStatus;
import com.stayscape.entity.FavouriteType;
import com.stayscape.entity.Hotel;
import com.stayscape.entity.Room;
import com.stayscape.exception.RoomUnavailableException;
import com.stayscape.repository.BookingRepository;
import com.stayscape.repository.HotelRepository;
import com.stayscape.repository.RoomRepository;
import com.stayscape.service.BookingService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BookingFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingService bookingService;

    @Test
    @DisplayName("Seeded hotels, search, availability, booking, retrieval, cancellation & capacity release work end-to-end")
    void fullBookingLifecycleIntegrationTest() throws Exception {
        // 1. At least 5 seeded hotels exist
        mockMvc.perform(get("/api/hotels"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))));

        // 2. Search by location works
        mockMvc.perform(get("/api/hotels/search").param("location", "Mumbai"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].location", is("Mumbai")));

        // Pick Manali hotel (4 total rooms) or create dedicated room check
        Hotel manali = hotelRepository.findByLocationContainingIgnoreCaseOrderByIdAsc("Manali").get(0);
        Room room = roomRepository.findByHotelId(manali.getId()).get(0);

        LocalDate checkIn = LocalDate.now().plusDays(20);
        LocalDate checkOut = LocalDate.now().plusDays(23); // 3 nights

        // 3. Availability returns initial totalRooms
        mockMvc.perform(get("/api/hotels/{id}/availability", manali.getId())
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.numberOfNights", is(3)))
                .andExpect(jsonPath("$.available", is(true)));

        // 4. Create booking -> backend calculates authoritative total (3 * pricePerNight)
        BookingRequestDto req = new BookingRequestDto();
        req.setCustomerName("Priya Nair");
        req.setCustomerEmail("priya.nair@example.com");
        req.setHotelId(manali.getId());
        req.setRoomId(room.getId());
        req.setCheckIn(checkIn);
        req.setCheckOut(checkOut);
        req.setNumberOfRooms(1);

        MvcResult createResult = mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bookingReference", startsWith("STAY-")))
                .andExpect(jsonPath("$.bookingStatus", is("CONFIRMED")))
                .andExpect(jsonPath("$.numberOfNights", is(3)))
                .andExpect(jsonPath("$.totalAmount", is(room.getPricePerNight().multiply(BigDecimal.valueOf(3)).doubleValue())))
                .andReturn();

        BookingResponseDto created = objectMapper.readValue(
                createResult.getResponse().getContentAsString(), BookingResponseDto.class);

        // 5. Retrieve booking with valid reference + email succeeds; wrong email is rejected
        mockMvc.perform(get("/api/bookings/{ref}", created.bookingReference())
                        .param("email", "priya.nair@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerName", is("Priya Nair")));

        mockMvc.perform(get("/api/bookings/{ref}", created.bookingReference())
                        .param("email", "wrong@example.com"))
                .andExpect(status().isForbidden());

        // 6. Overlapping availability reflects 1 booked room
        int expectedRemaining = room.getTotalRooms() - 1;
        mockMvc.perform(get("/api/hotels/{id}/availability", manali.getId())
                        .param("checkIn", checkIn.plusDays(1).toString())
                        .param("checkOut", checkOut.plusDays(1).toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableRooms", is(expectedRemaining)));

        // 7. Cancel booking -> status becomes CANCELLED & capacity is released
        mockMvc.perform(patch("/api/bookings/{ref}/cancel", created.bookingReference())
                        .param("email", "priya.nair@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bookingStatus", is("CANCELLED")));

        // Duplicate cancellation returns 409 Conflict
        mockMvc.perform(patch("/api/bookings/{ref}/cancel", created.bookingReference())
                        .param("email", "priya.nair@example.com"))
                .andExpect(status().isConflict());

        // Room capacity is released back to full totalRooms
        mockMvc.perform(get("/api/hotels/{id}/availability", manali.getId())
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availableRooms", is(room.getTotalRooms())));
    }

    @Test
    @DisplayName("Overlapping vs non-overlapping dates and exhausted capacity enforcement")
    void overlappingAndNonOverlappingCapacityTest() throws Exception {
        Hotel jaipur = hotelRepository.findByLocationContainingIgnoreCaseOrderByIdAsc("Jaipur").get(0);
        Room room = roomRepository.findByHotelId(jaipur.getId()).get(0);

        LocalDate checkIn = LocalDate.now().plusDays(40);
        LocalDate checkOut = LocalDate.now().plusDays(42);

        // Exhaust all rooms for [day 40, day 42)
        for (int i = 0; i < room.getTotalRooms(); i++) {
            BookingRequestDto req = new BookingRequestDto();
            req.setCustomerName("Guest " + i);
            req.setCustomerEmail("guest" + i + "@example.com");
            req.setHotelId(jaipur.getId());
            req.setRoomId(room.getId());
            req.setCheckIn(checkIn);
            req.setCheckOut(checkOut);
            req.setNumberOfRooms(1);
            bookingService.createBooking(req);
        }

        // Overlapping booking [day 41, day 43) must be rejected with 409 Conflict
        BookingRequestDto overlapping = new BookingRequestDto();
        overlapping.setCustomerName("Late Guest");
        overlapping.setCustomerEmail("late@example.com");
        overlapping.setHotelId(jaipur.getId());
        overlapping.setRoomId(room.getId());
        overlapping.setCheckIn(checkIn.plusDays(1));
        overlapping.setCheckOut(checkOut.plusDays(1));
        overlapping.setNumberOfRooms(1);

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overlapping)))
                .andExpect(status().isConflict());

        // Adjacent non-overlapping booking [day 42, day 44) MUST succeed (checkOut == next checkIn)
        BookingRequestDto nonOverlapping = new BookingRequestDto();
        nonOverlapping.setCustomerName("Next Guest");
        nonOverlapping.setCustomerEmail("next@example.com");
        nonOverlapping.setHotelId(jaipur.getId());
        nonOverlapping.setRoomId(room.getId());
        nonOverlapping.setCheckIn(checkOut);
        nonOverlapping.setCheckOut(checkOut.plusDays(2));
        nonOverlapping.setNumberOfRooms(1);

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(nonOverlapping)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.bookingStatus", is("CONFIRMED")));
    }

    @Test
    @DisplayName("Simultaneous booking attempts for the last room cannot overbook capacity")
    void simultaneousBookingsPreventOverbookingTest() throws Exception {
        Hotel goa = hotelRepository.findByLocationContainingIgnoreCaseOrderByIdAsc("Goa").get(0);
        Room room = roomRepository.findByHotelId(goa.getId()).get(0);

        LocalDate checkIn = LocalDate.now().plusDays(70);
        LocalDate checkOut = LocalDate.now().plusDays(72);

        // Book (totalRooms - 1) rooms so only 1 room remains
        for (int i = 0; i < room.getTotalRooms() - 1; i++) {
            BookingRequestDto setupReq = new BookingRequestDto();
            setupReq.setCustomerName("Prebooked " + i);
            setupReq.setCustomerEmail("pre" + i + "@example.com");
            setupReq.setHotelId(goa.getId());
            setupReq.setRoomId(room.getId());
            setupReq.setCheckIn(checkIn);
            setupReq.setCheckOut(checkOut);
            setupReq.setNumberOfRooms(1);
            bookingService.createBooking(setupReq);
        }

        // Launch 4 concurrent threads all trying to grab the last remaining room
        int threads = 4;
        ExecutorService executor = Executors.newFixedThreadPool(threads);
        CountDownLatch readyLatch = new CountDownLatch(threads);
        CountDownLatch startLatch = new CountDownLatch(1);
        List<Future<Boolean>> results = new ArrayList<>();

        for (int i = 0; i < threads; i++) {
            final int idx = i;
            results.add(executor.submit(() -> {
                readyLatch.countDown();
                startLatch.await();
                try {
                    BookingRequestDto raceReq = new BookingRequestDto();
                    raceReq.setCustomerName("Racer " + idx);
                    raceReq.setCustomerEmail("racer" + idx + "@example.com");
                    raceReq.setHotelId(goa.getId());
                    raceReq.setRoomId(room.getId());
                    raceReq.setCheckIn(checkIn);
                    raceReq.setCheckOut(checkOut);
                    raceReq.setNumberOfRooms(1);
                    bookingService.createBooking(raceReq);
                    return true;
                } catch (RoomUnavailableException ex) {
                    return false;
                }
            }));
        }

        readyLatch.await(5, TimeUnit.SECONDS);
        startLatch.countDown();

        int successes = 0;
        int rejections = 0;
        for (Future<Boolean> future : results) {
            if (future.get(10, TimeUnit.SECONDS)) {
                successes++;
            } else {
                rejections++;
            }
        }
        executor.shutdown();

        assertEquals(1, successes, "Exactly 1 concurrent thread should win the last available room");
        assertEquals(threads - 1, rejections, "All other concurrent threads should fail with RoomUnavailableException");

        long totalConfirmedForDates = bookingRepository.sumOverlappingBookedRooms(
                room.getId(), BookingStatus.CONFIRMED, checkIn, checkOut);
        assertEquals(room.getTotalRooms().longValue(), totalConfirmedForDates);
    }

    @Test
    @DisplayName("Smart Stay Companion nearby places and Favourites CRUD APIs work end-to-end")
    void smartStayAndFavouritesIntegrationTest() throws Exception {
        Hotel mumbai = hotelRepository.findByLocationContainingIgnoreCaseOrderByIdAsc("Mumbai").get(0);

        mockMvc.perform(get("/api/hotels/{id}/nearby-places", mumbai.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))));

        mockMvc.perform(get("/api/hotels/{id}/nearby-places", mumbai.getId())
                        .param("category", "ATTRACTIONS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].category", is("ATTRACTIONS")));

        FavouriteRequestDto favReq = new FavouriteRequestDto();
        favReq.setCustomerEmail("traveller@example.com");
        favReq.setHotelId(mumbai.getId());
        favReq.setFavouriteType(FavouriteType.HOTEL);

        MvcResult favRes = mockMvc.perform(post("/api/favourites")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(favReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.hotelName", is(mumbai.getName())))
                .andReturn();

        Long favId = objectMapper.readTree(favRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/favourites").param("email", "traveller@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        mockMvc.perform(delete("/api/favourites/{id}", favId)
                        .param("email", "traveller@example.com"))
                .andExpect(status().isNoContent());
    }
}
