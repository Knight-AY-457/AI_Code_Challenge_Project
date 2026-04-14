package com.code_AI.demo.service;

import com.code_AI.demo.entity.*;
import com.code_AI.demo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private HolidayRepository holidayRepository;

    @Autowired
    private SeatBlockRepository seatBlockRepository;

    @Autowired
    private ScheduleService scheduleService;

    public String bookFloater(Long employeeId, Long seatId, LocalDate date) {
        // Rule 2: Booking timing
        if (!LocalTime.now().isAfter(LocalTime.of(15, 0))) {
            return "Booking only opens after 3 PM.";
        }

        if (!date.isEqual(LocalDate.now().plusDays(1))) {
            if (!(LocalDate.now().getDayOfWeek() == java.time.DayOfWeek.FRIDAY && date.isEqual(LocalDate.now().plusDays(3)))) {
                return "You can only book for the next working day.";
            }
        }

        // Rule 1: No booking on holidays
        if (!scheduleService.isWorkingDay(date) || holidayRepository.findByDate(date).isPresent()) {
            return "Cannot book on a non-working day or holiday.";
        }

        // Feature: Admin Blocks
        if (seatBlockRepository.findByDate(date).stream()
                .anyMatch(b -> b.getSeat() == null || b.getSeat().getId().equals(seatId))) {
            return "This seat or the entire day is blocked by admin.";
        }

        Seat seat = seatRepository.findById(seatId).orElse(null);
        if (seat == null || seat.getType() != Enums.SeatType.FLOATER) {
            return "You can only book floater seats.";
        }

        Employee employee = employeeRepository.findById(employeeId).orElse(null);
        if (employee == null) {
            return "Employee not found.";
        }

        // Rule: If they already have a fixed seat today, they can't book a floater.
        Enums.Batch dayBatch = scheduleService.getBatchForDate(date);
        if (employee.getBatch() == dayBatch) {
            return "You already have a designated fixed seat for this day.";
        }

        // Check if employee already booked a floater for this day
        boolean alreadyBooked = bookingRepository.findByDate(date).stream()
                                  .anyMatch(b -> b.getEmployee().getId().equals(employeeId));
        if (alreadyBooked) {
             return "You have already booked a floater seat for this day.";
        }

        // Check if seat is already taken
        boolean seatTaken = bookingRepository.findByDate(date).stream()
                                  .anyMatch(b -> b.getSeat().getId().equals(seatId));
        if (seatTaken) {
             return "This seat is already booked by someone else.";
        }

        // Create booking
        Booking booking = new Booking();
        booking.setEmployee(employee);
        booking.setSeat(seat);
        booking.setDate(date);
        booking.setStatus(Enums.BookingStatus.BOOKED);
        bookingRepository.save(booking);

        return "Successfully booked floater seat!";
    }

    public List<java.util.Map<String, Object>> getDailyAllocations(LocalDate date) {
        List<java.util.Map<String, Object>> allocations = new java.util.ArrayList<>();
        List<Seat> allSeats = seatRepository.findAll();
        
        Enums.Batch dayBatch = scheduleService.getBatchForDate(date);
        boolean isWorkingDay = scheduleService.isWorkingDay(date) && holidayRepository.findByDate(date).isEmpty();
        
        List<Booking> dateBookings = bookingRepository.findByDate(date);
        List<SeatBlock> dateBlocks = seatBlockRepository.findByDate(date);
        
        boolean entireDayBlocked = dateBlocks.stream().anyMatch(b -> b.getSeat() == null);
        
        // Find squad members for the day if it's a working day
        List<Employee> batchEmployees = (isWorkingDay && dayBatch != null && !entireDayBlocked) 
            ? employeeRepository.findAll().stream().filter(e -> e.getBatch() == dayBatch).toList()
            : new java.util.ArrayList<>();
            
        for (Seat seat : allSeats) {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("seatId", seat.getId());
            map.put("seatNumber", seat.getNumber());
            map.put("type", seat.getType().name());
            
            boolean isBlocked = entireDayBlocked || dateBlocks.stream().anyMatch(b -> b.getSeat() != null && b.getSeat().getId().equals(seat.getId()));
            
            if (isBlocked) {
                map.put("status", "BLOCKED");
                allocations.add(map);
                continue;
            }
            
            if (!isWorkingDay) {
                map.put("status", "HOLIDAY");
                allocations.add(map);
                continue;
            }
            
            // Check manual floater/override bookings
            Booking booking = dateBookings.stream().filter(b -> b.getSeat().getId().equals(seat.getId())).findFirst().orElse(null);
            if (booking != null) {
                map.put("status", "BOOKED");
                map.put("employeeId", booking.getEmployee().getId());
                map.put("employeeName", booking.getEmployee().getName());
                allocations.add(map);
                continue;
            }
            
            // If it's a fixed seat, automatically assign it to the corresponding batch's squad member
            if (seat.getType() == Enums.SeatType.FIXED) {
                // Find a member of that squad in the batch who isn't already assigned to another fixed seat earlier
                // For simplicity, map seat (1-40) to employee in that batch and squad directly somehow.
                // We have 8 members per squad, 5 squads. Fixed seats 1-8 go to Squad 1. 9-16 go to Squad 2.
                // `seat.getNumber()` gives 1-40.
                final int seatNum = seat.getNumber();
                Employee fixedEmp = batchEmployees.stream().filter(e -> {
                    // Squad 1: members 1-8. e.id might be 1-40 (batch 1) or 41-80 (batch 2).
                    // We just sort them and pick the (seatNum - 1) % 8 th member of that squad.
                    return e.getSquad() == seat.getSquad();
                }).sorted(java.util.Comparator.comparing(Employee::getId))
                  .skip((seatNum - 1) % 8)
                  .findFirst().orElse(null);
                  
                if (fixedEmp != null) {
                    map.put("status", "ASSIGNED");
                    map.put("employeeId", fixedEmp.getId());
                    map.put("employeeName", fixedEmp.getName());
                } else {
                    map.put("status", "AVAILABLE"); // Should not happen with perfect data
                }
            } else {
                map.put("status", "AVAILABLE");
            }
            
            allocations.add(map);
        }
        
        return allocations;
    }
}
