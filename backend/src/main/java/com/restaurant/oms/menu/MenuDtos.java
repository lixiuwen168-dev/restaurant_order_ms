package com.restaurant.oms.menu;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;

public final class MenuDtos {
    private MenuDtos() {}

    public record ItemView(Long id, String name, String description, BigDecimal price, String imageUrl,
                           boolean available, Integer stockQuantity, List<String> allergens,
                           List<String> dietaryTags) {}
    public record CategoryView(Long id, String name, int displayOrder, List<ItemView> items) {}
    public record CategoryRequest(@NotBlank @Size(max=100) String name, @Min(0) int displayOrder) {}
    public record ItemRequest(@NotNull @Positive Long categoryId, @NotBlank @Size(max=150) String name,
                              @Size(max=10000) String description, @NotNull @DecimalMin("0.00") @Digits(integer=8, fraction=2) BigDecimal price,
                              @Size(max=500) String imageUrl, Boolean available,
                              @PositiveOrZero Integer stockQuantity, List<@NotBlank @Size(max=80) String> allergens,
                              List<@NotBlank @Size(max=80) String> dietaryTags) {}
    public record AvailabilityRequest(@NotNull Boolean available) {}
    public record StockRequest(@PositiveOrZero Integer stockQuantity) {}
}
