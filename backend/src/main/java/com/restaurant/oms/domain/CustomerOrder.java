package com.restaurant.oms.domain;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity @Table(name = "orders")
@Getter @Setter @NoArgsConstructor
public class CustomerOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "table_id") private DiningTable table;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "customer_id") private User customer;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "created_by") private User createdBy;
    @Enumerated(EnumType.STRING) @Column(name = "order_type") private OrderType orderType;
    @Enumerated(EnumType.STRING) private OrderStatus status = OrderStatus.PENDING;
    @Enumerated(EnumType.STRING) @Column(name = "payment_status") private PaymentStatus paymentStatus = PaymentStatus.UNPAID;
    @Column(name = "discount_amount") private BigDecimal discountAmount = BigDecimal.ZERO;
    @Column(name = "total_amount") private BigDecimal totalAmount = BigDecimal.ZERO;
    private String notes;
    @Column(name = "created_at") private Instant createdAt = Instant.now();
    @Column(name = "updated_at") private Instant updatedAt = Instant.now();

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    public void addItem(OrderItem i) { items.add(i); i.setOrder(this); }

    @PreUpdate void touch() { updatedAt = Instant.now(); }
}
