package com.restaurant.oms.order;

import com.restaurant.oms.domain.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {}

    public record Line(@NotNull Long menuItemId,
                       @Min(1) @Max(50) int quantity,
                       @Size(max = 255) String specialInstructions) {}

    public record CreateOrderRequest(@NotNull OrderType orderType,
                                     Long tableId,
                                     Long customerId,                 // staff only: attach an order to a customer
                                     @DecimalMin("0.00") BigDecimal discountAmount, // staff only
                                     @Size(max = 500) String notes,
                                     @NotEmpty @Valid List<Line> items) {}

    public record StatusRequest(@NotNull OrderStatus status) {}

    public record ItemView(Long menuItemId, String name, int quantity, BigDecimal unitPrice, String specialInstructions) {}

    public record OrderResponse(Long id, Long tableId, Integer tableNumber, Long customerId, OrderType orderType,
                                OrderStatus status, PaymentStatus paymentStatus, BigDecimal discountAmount,
                                BigDecimal totalAmount, String notes, Instant createdAt, Instant updatedAt,
                                List<ItemView> items) {}

    /** Pushed over WebSocket. type = ORDER_CREATED | ORDER_STATUS_CHANGED | ORDER_PAID */
    public record OrderEvent(String type, OrderResponse order) {}
}
