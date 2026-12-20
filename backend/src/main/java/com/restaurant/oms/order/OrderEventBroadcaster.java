package com.restaurant.oms.order;

import com.restaurant.oms.order.OrderDtos.OrderEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.*;

/** Broadcasts only AFTER the DB transaction commits, so clients never see rolled-back orders. */
@Component
@RequiredArgsConstructor
public class OrderEventBroadcaster {
    private final SimpMessagingTemplate ws;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void on(OrderEvent e) {
        ws.convertAndSend("/topic/kitchen", e);
        ws.convertAndSend("/topic/waiters", e);
        ws.convertAndSend("/topic/orders/" + e.order().id(), e);
    }
}
