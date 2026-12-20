package com.restaurant.oms.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;

@Entity @Table(name = "menu_items")
@Getter @Setter @NoArgsConstructor
public class MenuItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "category_id")
    private Category category;
    private String name;
    private String description;
    private BigDecimal price;
    @Column(name = "image_url") private String imageUrl;
    @Column(name = "is_available") private boolean available = true;
    @Column(name = "stock_quantity") private Integer stockQuantity;   // null = unlimited
    @JdbcTypeCode(SqlTypes.ARRAY) @Column(columnDefinition = "text[]") private String[] allergens = new String[0];
    @JdbcTypeCode(SqlTypes.ARRAY) @Column(name = "dietary_tags", columnDefinition = "text[]") private String[] dietaryTags = new String[0];
}
