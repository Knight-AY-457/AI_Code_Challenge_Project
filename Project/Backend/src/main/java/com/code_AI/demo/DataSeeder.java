package com.code_AI.demo;

import com.code_AI.demo.entity.*;
import com.code_AI.demo.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private SeatRepository seatRepository;

    @Override
    public void run(String... args) throws Exception {
        seedData();
    }

    private void seedData() {
        if (employeeRepository.count() == 0) {
            for (int b = 0; b < 2; b++) {
                Enums.Batch batch = b == 0 ? Enums.Batch.ONE : Enums.Batch.TWO;
                for (int s = 1; s <= 5; s++) {
                    for (int m = 1; m <= 8; m++) {
                        Employee e = new Employee();
                        e.setName("Squad " + s + " Batch " + batch.name() + " #" + m);
                        e.setSquad(s);
                        e.setBatch(batch);
                        employeeRepository.save(e);
                    }
                }
            }
        }

        if (seatRepository.count() == 0) {
            for (int i = 1; i <= 50; i++) {
                Seat s = new Seat();
                s.setNumber(i);
                if (i <= 40) {
                    int squad = ((i - 1) / 8) + 1;
                    s.setSquad(squad);
                    s.setType(Enums.SeatType.FIXED);
                } else {
                    s.setSquad(0);
                    s.setType(Enums.SeatType.FLOATER);
                }
                seatRepository.save(s);
            }
        }
    }
}
