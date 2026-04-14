package com.code_AI.demo.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "seats")
public class Seat {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int number; // 1-50

    @Enumerated(EnumType.STRING)
    private Enums.SeatType type;

    private int squad; // for FIXED, 1-5
}
