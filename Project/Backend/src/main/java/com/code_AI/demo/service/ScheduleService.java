package com.code_AI.demo.service;

import com.code_AI.demo.entity.Enums;
import org.springframework.stereotype.Service;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class ScheduleService {

    // Anchor to a specific known Monday for the 2-week cycle reference.
    private static final LocalDate CYCLE_START_MONDAY = LocalDate.of(2024, 1, 1); // Jan 1, 2024 was a Monday

    public Enums.Batch getBatchForDate(LocalDate date) {
        if (!isWorkingDay(date)) {
            return null; // No batch assigned on weekends
        }

        long weeksBetween = ChronoUnit.WEEKS.between(CYCLE_START_MONDAY, date);
        boolean isWeek1 = (weeksBetween % 2 == 0);
        
        int day = date.getDayOfWeek().getValue(); // 1 Mon - 5 Fri
        
        boolean isMonToWed = (day >= 1 && day <= 3);
        
        if (isWeek1) {
            return isMonToWed ? Enums.Batch.ONE : Enums.Batch.TWO;
        } else {
            return isMonToWed ? Enums.Batch.TWO : Enums.Batch.ONE;
        }
    }

    public boolean isWorkingDay(LocalDate date) {
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        return dayOfWeek != DayOfWeek.SATURDAY && dayOfWeek != DayOfWeek.SUNDAY;
    }
}
