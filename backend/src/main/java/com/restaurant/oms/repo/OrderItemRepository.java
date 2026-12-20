package com.restaurant.oms.repo;

import com.restaurant.oms.domain.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    boolean existsByMenuItemId(Long menuItemId);
}
