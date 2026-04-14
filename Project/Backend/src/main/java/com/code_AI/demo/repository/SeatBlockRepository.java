package com.code_AI.demo.repository;

import com.code_AI.demo.entity.SeatBlock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface SeatBlockRepository extends JpaRepository<SeatBlock, Long> {
    List<SeatBlock> findByDate(LocalDate date);
}
