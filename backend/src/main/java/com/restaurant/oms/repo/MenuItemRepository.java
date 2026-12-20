package com.restaurant.oms.repo;

import com.restaurant.oms.domain.MenuItem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.*;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByCategoryIdOrderByNameAsc(Long categoryId);
    List<MenuItem> findByCategoryIdAndAvailableTrueOrderByNameAsc(Long categoryId);
    /** Row-locks the items so concurrent orders cannot oversell limited stock. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from MenuItem m where m.id in :ids order by m.id")
    List<MenuItem> lockAllByIdIn(@Param("ids") Collection<Long> ids);
}
