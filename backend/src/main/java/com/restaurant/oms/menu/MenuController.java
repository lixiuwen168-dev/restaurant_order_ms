package com.restaurant.oms.menu;

import com.restaurant.oms.menu.MenuDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/menu") @RequiredArgsConstructor
public class MenuController {
    private final MenuService service;

    @GetMapping public List<CategoryView> publicMenu() { return service.publicMenu(); }
    @PostMapping("/categories") @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public CategoryView createCategory(@Valid @RequestBody CategoryRequest r) { return service.createCategory(r); }
    @PutMapping("/categories/{id}") @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public CategoryView updateCategory(@PathVariable long id, @Valid @RequestBody CategoryRequest r) { return service.updateCategory(id,r); }
    @DeleteMapping("/categories/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public void deleteCategory(@PathVariable long id) { service.deleteCategory(id); }
    @PostMapping("/items") @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ItemView createItem(@Valid @RequestBody ItemRequest r) { return service.createItem(r); }
    @PutMapping("/items/{id}") @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ItemView updateItem(@PathVariable long id, @Valid @RequestBody ItemRequest r) { return service.updateItem(id,r); }
    @DeleteMapping("/items/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public void deleteItem(@PathVariable long id) { service.deleteItem(id); }
    @PatchMapping("/items/{id}/availability") @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ItemView availability(@PathVariable long id, @Valid @RequestBody AvailabilityRequest r) { return service.availability(id,r.available()); }
    @PatchMapping("/items/{id}/stock") @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ItemView stock(@PathVariable long id, @Valid @RequestBody StockRequest r) { return service.stock(id,r.stockQuantity()); }
}
