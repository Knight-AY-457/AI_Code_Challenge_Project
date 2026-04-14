package com.code_AI.demo.controller;

import com.code_AI.demo.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping("/bookings/floater")
    public String bookFloater(@RequestParam Long employeeId, @RequestParam Long seatId, @RequestParam String dateStr) {
        LocalDate date = LocalDate.parse(dateStr);
        return bookingService.bookFloater(employeeId, seatId, date);
    }
}
