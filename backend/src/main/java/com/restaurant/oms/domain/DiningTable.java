package com.restaurant.oms.domain;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "dining_tables")
@Getter @Setter @NoArgsConstructor
public class DiningTable {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "table_number") private int tableNumber;
    private int capacity;
    @Enumerated(EnumType.STRING) private TableStatus status = TableStatus.AVAILABLE;
    @Column(name = "qr_code_url") private String qrCodeUrl;
}
