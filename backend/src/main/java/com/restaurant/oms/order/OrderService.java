package com.restaurant.oms.order;

import com.restaurant.oms.common.ApiException;
import com.restaurant.oms.domain.*;
import com.restaurant.oms.order.OrderDtos.*;
import com.restaurant.oms.repo.*;
import com.restaurant.oms.security.AuthUser;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

import static com.restaurant.oms.domain.OrderStatus.*;

@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orders;
    private final MenuItemRepository menu;
    private final DiningTableRepository tables;
    private final UserRepository users;
    private final ApplicationEventPublisher events;

    /** Legal state machine. Who may trigger each move is checked in assertMayTransition. */
    private static final Map<OrderStatus, Set<OrderStatus>> FLOW = Map.of(
            PENDING,   EnumSet.of(PREPARING, CANCELLED),
            PREPARING, EnumSet.of(READY, CANCELLED),
            READY,     EnumSet.of(SERVED),
            SERVED,    EnumSet.noneOf(OrderStatus.class),
            CANCELLED, EnumSet.noneOf(OrderStatus.class));

    private static final Set<Role> STAFF = EnumSet.of(Role.ADMIN, Role.MANAGER, Role.WAITER, Role.KITCHEN);

    // ------------------------------------------------------------------ create
    @Transactional
    public OrderResponse create(CreateOrderRequest req, AuthUser actor) {
        boolean isCustomer = actor.role() == Role.CUSTOMER;

        // 1. table rules
        DiningTable table = null;
        if (req.orderType() == OrderType.DINE_IN) {
            if (req.tableId() == null) throw ApiException.badRequest("tableId is required for dine-in orders");
            table = tables.findById(req.tableId()).orElseThrow(() -> ApiException.notFound("Table not found"));
            if (isCustomer && table.getStatus() == TableStatus.RESERVED)
                throw ApiException.conflict("This table is reserved");
        } else if (req.tableId() != null) {
            throw ApiException.badRequest("Takeaway orders must not have a tableId");
        }

        // 2. lock menu items, validate availability + stock
        List<Long> ids = req.items().stream().map(Line::menuItemId).distinct().toList();
        Map<Long, MenuItem> items = menu.lockAllByIdIn(ids).stream()
                .collect(Collectors.toMap(MenuItem::getId, m -> m));
        if (items.size() != ids.size()) throw ApiException.notFound("One or more menu items do not exist");

        CustomerOrder order = new CustomerOrder();
        order.setOrderType(req.orderType());
        order.setTable(table);
        order.setNotes(req.notes());
        order.setCreatedBy(users.getReferenceById(actor.id()));
        if (isCustomer) order.setCustomer(users.getReferenceById(actor.id()));
        else if (req.customerId() != null)
            order.setCustomer(users.findById(req.customerId()).orElseThrow(() -> ApiException.notFound("Customer not found")));

        BigDecimal subtotal = BigDecimal.ZERO;
        for (Line l : req.items()) {
            MenuItem m = items.get(l.menuItemId());
            if (!m.isAvailable()) throw ApiException.conflict(m.getName() + " is currently unavailable");
            if (m.getStockQuantity() != null) {
                if (m.getStockQuantity() < l.quantity())
                    throw ApiException.conflict("Only " + m.getStockQuantity() + " left of " + m.getName());
                m.setStockQuantity(m.getStockQuantity() - l.quantity());
            }
            OrderItem oi = new OrderItem();
            oi.setMenuItem(m);
            oi.setQuantity(l.quantity());
            oi.setUnitPrice(m.getPrice());                       // price snapshot
            oi.setSpecialInstructions(l.specialInstructions());
            order.addItem(oi);
            subtotal = subtotal.add(m.getPrice().multiply(BigDecimal.valueOf(l.quantity())));
        }

        // 3. discount (staff only) and total
        BigDecimal discount = req.discountAmount() == null ? BigDecimal.ZERO : req.discountAmount();
        if (discount.signum() > 0) {
            if (isCustomer) throw ApiException.forbidden("Customers cannot apply discounts");
            if (discount.compareTo(subtotal) > 0) throw ApiException.badRequest("Discount exceeds order subtotal");
        }
        order.setDiscountAmount(discount);
        order.setTotalAmount(subtotal.subtract(discount));

        // 4. persist, occupy table, notify
        CustomerOrder saved = orders.save(order);
        if (table != null && table.getStatus() != TableStatus.OCCUPIED) table.setStatus(TableStatus.OCCUPIED);
        OrderResponse resp = toResponse(saved);
        events.publishEvent(new OrderEvent("ORDER_CREATED", resp));
        return resp;
    }

    // ------------------------------------------------------------ transitions
    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus target, AuthUser actor) {
        CustomerOrder o = load(id);
        if (!FLOW.get(o.getStatus()).contains(target))
            throw ApiException.conflict("Cannot move order from " + o.getStatus() + " to " + target);
        assertMayTransition(o, target, actor);

        if (target == CANCELLED) restoreStock(o);
        o.setStatus(target);
        if (target == SERVED || target == CANCELLED) releaseTableIfIdle(o.getTable());

        OrderResponse resp = toResponse(o);
        events.publishEvent(new OrderEvent("ORDER_STATUS_CHANGED", resp));
        return resp;
    }

    @Transactional
    public OrderResponse markPaid(Long id, AuthUser actor) {
        CustomerOrder o = load(id);
        if (o.getStatus() == CANCELLED) throw ApiException.conflict("Cancelled orders cannot be paid");
        if (o.getPaymentStatus() == PaymentStatus.PAID) throw ApiException.conflict("Order is already paid");
        o.setPaymentStatus(PaymentStatus.PAID);
        releaseTableIfIdle(o.getTable());
        OrderResponse resp = toResponse(o);
        events.publishEvent(new OrderEvent("ORDER_PAID", resp));
        return resp;
    }

    // ------------------------------------------------------------------ reads
    @Transactional(readOnly = true)
    public OrderResponse get(Long id, AuthUser actor) {
        CustomerOrder o = load(id);
        if (!STAFF.contains(actor.role()) && !isOwner(o, actor))
            throw ApiException.forbidden("You can only view your own orders");
        return toResponse(o);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listByStatus(Collection<OrderStatus> statuses) {
        return orders.findByStatuses(statuses).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> mine(AuthUser actor) {
        return orders.findByCustomer(actor.id()).stream().map(this::toResponse).toList();
    }

    // --------------------------------------------------------------- helpers
    private void assertMayTransition(CustomerOrder o, OrderStatus target, AuthUser actor) {
        Role r = actor.role();
        boolean ok = switch (target) {
            case PREPARING, READY -> r == Role.KITCHEN || r == Role.MANAGER || r == Role.ADMIN;
            case SERVED           -> r == Role.WAITER || r == Role.KITCHEN || r == Role.MANAGER || r == Role.ADMIN;
            case CANCELLED        -> r == Role.MANAGER || r == Role.ADMIN
                                     || (o.getStatus() == PENDING && (r == Role.WAITER || (r == Role.CUSTOMER && isOwner(o, actor))));
            default               -> false;
        };
        if (!ok) throw ApiException.forbidden("Your role cannot move this order to " + target);
    }

    private boolean isOwner(CustomerOrder o, AuthUser a) {
        return o.getCustomer() != null && o.getCustomer().getId().equals(a.id());
    }

    private void restoreStock(CustomerOrder o) {
        List<Long> ids = o.getItems().stream().map(i -> i.getMenuItem().getId()).distinct().toList();
        Map<Long, MenuItem> locked = menu.lockAllByIdIn(ids).stream().collect(Collectors.toMap(MenuItem::getId, m -> m));
        for (OrderItem i : o.getItems()) {
            MenuItem m = locked.get(i.getMenuItem().getId());
            if (m.getStockQuantity() != null) m.setStockQuantity(m.getStockQuantity() + i.getQuantity());
        }
    }

    private void releaseTableIfIdle(DiningTable t) {
        if (t == null) return;
        long open = orders.countOpenOrders(t, CANCELLED, SERVED, PaymentStatus.PAID);
        if (open == 0 && t.getStatus() == TableStatus.OCCUPIED) t.setStatus(TableStatus.AVAILABLE);
    }

    private CustomerOrder load(Long id) {
        return orders.findWithDetails(id).orElseThrow(() -> ApiException.notFound("Order not found"));
    }

    OrderResponse toResponse(CustomerOrder o) {
        List<ItemView> items = o.getItems().stream()
                .map(i -> new ItemView(i.getMenuItem().getId(), i.getMenuItem().getName(), i.getQuantity(),
                        i.getUnitPrice(), i.getSpecialInstructions())).toList();
        DiningTable t = o.getTable();
        return new OrderResponse(o.getId(), t == null ? null : t.getId(), t == null ? null : t.getTableNumber(),
                o.getCustomer() == null ? null : o.getCustomer().getId(), o.getOrderType(), o.getStatus(),
                o.getPaymentStatus(), o.getDiscountAmount(), o.getTotalAmount(), o.getNotes(),
                o.getCreatedAt(), o.getUpdatedAt(), items);
    }
}
