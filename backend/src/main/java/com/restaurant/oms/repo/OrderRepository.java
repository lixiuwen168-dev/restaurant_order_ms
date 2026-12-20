package com.restaurant.oms.repo;

import com.restaurant.oms.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    String FETCH = "select distinct o from CustomerOrder o left join fetch o.items i left join fetch i.menuItem left join fetch o.table ";

    @Query(FETCH + "where o.id = :id")
    Optional<CustomerOrder> findWithDetails(@Param("id") Long id);

    @Query(FETCH + "where o.status in :statuses order by o.createdAt asc")
    List<CustomerOrder> findByStatuses(@Param("statuses") Collection<OrderStatus> statuses);

    @Query(FETCH + "where o.customer.id = :customerId order by o.createdAt desc")
    List<CustomerOrder> findByCustomer(@Param("customerId") Long customerId);

    /** Orders on this table that still need kitchen work, serving or payment. */
    @Query("select count(o) from CustomerOrder o where o.table = :table and o.status <> :cancelled "
         + "and (o.status <> :served or o.paymentStatus <> :paid)")
    long countOpenOrders(@Param("table") DiningTable table, @Param("cancelled") OrderStatus cancelled,
                         @Param("served") OrderStatus served, @Param("paid") PaymentStatus paid);
}
