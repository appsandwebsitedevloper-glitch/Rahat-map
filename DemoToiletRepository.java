package com.rahatmap.repository;

import com.rahatmap.model.ToiletLocation;
import com.rahatmap.model.ToiletReport;
import com.rahatmap.model.ToiletSuggestion;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class DemoToiletRepository {

    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm");

    private final AtomicLong toiletIdSeq = new AtomicLong(100);
    private final AtomicLong reportIdSeq = new AtomicLong(1);

    private final List<ToiletLocation> toilets = new CopyOnWriteArrayList<>();
    private final List<ToiletReport> reports = new CopyOnWriteArrayList<>();

    public DemoToiletRepository() {
        seedDemoLocations();
    }

    private void seedDemoLocations() {
        toilets.add(new ToiletLocation(
                1L,
                "Community Toilet - Sector 15",
                "Near Kadamb Road & Sector 15 Park",
                "Plot 18, Sector 15, Vashi, Navi Mumbai (Demo)",
                19.0762,
                72.9986,
                true,
                "06:00 AM - 10:30 PM",
                true,
                "Free",
                true,
                "Ramp at entrance, wide stall",
                "2 hours ago (Demo)",
                false
        ));

        toilets.add(new ToiletLocation(
                2L,
                "Public Utility - Vashi Station",
                "Near Railway & Bus Interchange",
                "Station Forecourt, Sector 30A, Vashi (Demo)",
                19.0636,
                72.9989,
                true,
                "24 hours",
                false,
                "₹5 (Paid)",
                true,
                "Ground-level entry, grab bars",
                "Yesterday (Demo)",
                false
        ));

        toilets.add(new ToiletLocation(
                3L,
                "Market Complex Restroom - Sector 17",
                "Opposite Plaza Market",
                "Sector 17 Main Market, Vashi (Demo)",
                19.0725,
                72.9951,
                true,
                "08:00 AM - 09:30 PM",
                false,
                "₹5 (Paid)",
                false,
                "Two steps at entrance",
                "3 days ago (Demo)",
                false
        ));

        toilets.add(new ToiletLocation(
                4L,
                "Sagar Vihar Garden Toilet",
                "Sagar Vihar Promenade",
                "Sector 8 Waterfront, Vashi (Demo)",
                19.0684,
                72.9896,
                false,
                "06:00 AM - 08:00 PM",
                true,
                "Free",
                false,
                "Narrow doorway, no ramp",
                "5 hours ago (Demo)",
                false
        ));

        toilets.add(new ToiletLocation(
                5L,
                "Bus Depot Public Toilet - Sector 9",
                "Near NMMT Bus Depot",
                "Sector 9, Vashi, Navi Mumbai (Demo)",
                19.0801,
                72.9938,
                true,
                "05:30 AM - 11:00 PM",
                true,
                "Free",
                true,
                "Step-free entry & accessible stall",
                "1 day ago (Demo)",
                false
        ));

        toilets.add(new ToiletLocation(
                6L,
                "Civic Center Washroom - Sector 14",
                "Near Kamla Nehru Road",
                "Sector 14 Civic Complex, Vashi (Demo)",
                19.0789,
                73.0032,
                false,
                "09:00 AM - 06:00 PM",
                false,
                "₹10 (Paid)",
                true,
                "Elevator & ground-floor ramp",
                "4 days ago (Demo)",
                false
        ));
    }

    public List<ToiletLocation> findAllToilets() {
        return Collections.unmodifiableList(toilets);
    }

    public Optional<ToiletLocation> findById(Long id) {
        return toilets.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst();
    }

    public ToiletLocation addSuggestion(ToiletSuggestion suggestion) {
        String cleanCost = suggestion.isFree()
                ? "Free"
                : (suggestion.getCostLabel() == null || suggestion.getCostLabel().isBlank()
                ? "Paid (amount not specified)"
                : suggestion.getCostLabel().trim());

        String cleanHours = (suggestion.getOpeningHours() == null || suggestion.getOpeningHours().isBlank())
                ? (suggestion.isOpenNow() ? "Hours not specified (reported open)" : "Hours not specified")
                : suggestion.getOpeningHours().trim();

        String accessibilityText = suggestion.isWheelchairAccessible()
                ? "Wheelchair accessible (user-suggested)"
                : "Accessibility not confirmed";

        ToiletLocation added = new ToiletLocation(
                toiletIdSeq.incrementAndGet(),
                suggestion.getName().trim(),
                suggestion.getLandmark().trim(),
                suggestion.getAddress() == null || suggestion.getAddress().isBlank()
                        ? suggestion.getLandmark().trim() + " (User-suggested demo entry)"
                        : suggestion.getAddress().trim(),
                suggestion.getLatitude(),
                suggestion.getLongitude(),
                suggestion.isOpenNow(),
                cleanHours,
                suggestion.isFree(),
                cleanCost,
                suggestion.isWheelchairAccessible(),
                accessibilityText,
                "Suggested just now (In-memory demo)",
                true
        );

        toilets.add(0, added);
        return added;
    }

    public ToiletReport addReport(Long toiletId, String issueType, String details) {
        String toiletName = findById(toiletId)
                .map(ToiletLocation::getName)
                .orElse("General / Unlisted Location");

        ToiletReport report = new ToiletReport(
                reportIdSeq.incrementAndGet(),
                toiletId,
                toiletName,
                issueType.trim(),
                details == null ? "" : details.trim(),
                LocalDateTime.now().format(TIME_FORMAT)
        );
        reports.add(0, report);
        return report;
    }

    public List<ToiletReport> findAllReports() {
        return Collections.unmodifiableList(reports);
    }
}
