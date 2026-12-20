package com.restaurant.oms.order;

import com.restaurant.oms.domain.OrderStatus;
import com.restaurant.oms.order.OrderDtos.*;
import com.restaurant.oms.security.AuthUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {
    private final OrderService service;

    /** Waiter/POS, manager, admin, or a customer ordering from the QR menu. */
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('WAITER','MANAGER','ADMIN','CUSTOMER')")
    public OrderResponse create(@Valid @RequestBody CreateOrderRequest req, @AuthenticationPrincipal AuthUser actor) {
        return service.create(req, actor);
    }

    /** Staff view (KDS / POS). Default = active orders. Example: ?status=PENDING,PREPARING */
    @GetMapping
    @PreAuthorize("hasAnyRole('WAITER','KITCHEN','MANAGER','ADMIN')")
    public List<OrderResponse> list(@RequestParam(required = false) List<OrderStatus> status) {
        List<OrderStatus> s = (status == null || status.isEmpty())
                ? List.of(OrderStatus.PENDING, OrderStatus.PREPARING, OrderStatus.READY) : status;
        return service.listByStatus(s);
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('CUSTOMER')")
    public List<OrderResponse> mine(@AuthenticationPrincipal AuthUser actor) { return service.mine(actor); }

    @GetMapping("/{id}")
    public OrderResponse get(@PathVariable Long id, @AuthenticationPrincipal AuthUser actor) {
        return service.get(id, actor);
    }

    /** PENDING -> PREPARING -> READY -> SERVED (or CANCELLED). Role rules live in OrderService. */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('WAITER','KITCHEN','MANAGER','ADMIN','CUSTOMER')")
    public OrderResponse updateStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest req,
                                      @AuthenticationPrincipal AuthUser actor) {
        return service.updateStatus(id, req.status(), actor);
    }

    @PatchMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('WAITER','MANAGER','ADMIN')")
    public OrderResponse pay(@PathVariable Long id, @AuthenticationPrincipal AuthUser actor) {
        return service.markPaid(id, actor);
    }
}
