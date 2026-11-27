package com.rahatmap.controller;

import com.rahatmap.model.ToiletLocation;
import com.rahatmap.model.ToiletReport;
import com.rahatmap.model.ToiletSuggestion;
import com.rahatmap.repository.DemoToiletRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.List;
import java.util.Map;

@Controller
public class RahatMapController {

    private final DemoToiletRepository repository;

    public RahatMapController(DemoToiletRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/")
    public String home(Model model) {
        model.addAttribute("toilets", repository.findAllToilets());
        model.addAttribute("reports", repository.findAllReports());
        return "index";
    }

    @GetMapping("/api/toilets")
    @ResponseBody
    public List<ToiletLocation> getToilets() {
        return repository.findAllToilets();
    }

    @PostMapping("/api/toilets")
    @ResponseBody
    public ResponseEntity<?> suggestToilet(@RequestBody ToiletSuggestion suggestion) {
        if (suggestion.getName() == null || suggestion.getName().isBlank()
                || suggestion.getLandmark() == null || suggestion.getLandmark().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please enter both a place name and a nearby landmark."));
        }
        ToiletLocation created = repository.addSuggestion(suggestion);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/api/reports")
    @ResponseBody
    public List<ToiletReport> getReports() {
        return repository.findAllReports();
    }

    @PostMapping("/api/reports")
    @ResponseBody
    public ResponseEntity<?> submitReport(@RequestBody Map<String, Object> payload) {
        Object toiletIdObj = payload.get("toiletId");
        String issueType = payload.get("issueType") != null ? payload.get("issueType").toString() : "";
        String details = payload.get("details") != null ? payload.get("details").toString() : "";

        if (issueType.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Please select an issue type."));
        }

        Long toiletId = null;
        if (toiletIdObj != null && !toiletIdObj.toString().isBlank()) {
            try {
                toiletId = Long.parseLong(toiletIdObj.toString());
            } catch (NumberFormatException ignored) {
                toiletId = null;
            }
        }

        ToiletReport created = repository.addReport(toiletId, issueType, details);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
