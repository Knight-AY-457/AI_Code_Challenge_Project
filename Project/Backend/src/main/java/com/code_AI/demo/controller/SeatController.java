package com.code_AI.demo.controller;

import com.code_AI.demo.entity.Seat;
import com.code_AI.demo.repository.SeatRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class SeatController {

    @Autowired
    private SeatRepository seatRepository;
    
    @Autowired
    private com.code_AI.demo.service.BookingService bookingService;

    @GetMapping("/seats")
    public List<Seat> getAllSeats() {
        return seatRepository.findAll();
    }
    
    @GetMapping("/seats/daily-allocation")
    public List<java.util.Map<String, Object>> getDailyAllocations(@RequestParam String dateStr) {
        java.time.LocalDate date = java.time.LocalDate.parse(dateStr);
        return bookingService.getDailyAllocations(date);
    }
}
